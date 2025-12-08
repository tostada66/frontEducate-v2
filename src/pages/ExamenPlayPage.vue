<template>
  <q-page class="examen-play-page flex flex-center q-pa-lg">
    <!-- 🔵 Fondo dinámico -->
    <div class="bubble-bg">
      <div class="bubble bubble-1" />
      <div class="bubble bubble-2" />
      <div class="bubble bubble-3" />
      <div class="bubble bubble-4" />
    </div>
    <div class="wave-bg">
      <div class="wave" />
    </div>

    <!-- ⏳ Loader -->
    <div v-if="loading" class="loader-container">
      <q-spinner-hourglass color="white" size="60px" />
      <div class="q-mt-md">Cargando examen...</div>
    </div>

    <!-- 🧠 Examen activo -->
    <q-card
      v-else-if="preguntaActual"
      class="quiz-card shadow-10 q-pa-md relative-position"
    >
      <!-- 💜 Encabezado -->
      <q-card-section class="text-center relative-position header-section">
        <div class="titulo-examen">
          {{ examen?.titulo }}
        </div>

        <!-- 🔹 Número de pregunta -->
        <div class="pregunta-contador">
          <span>Pregunta</span>
          <span class="numero">{{ indiceActual + 1 }}</span>
          <span>de {{ preguntas.length }}</span>
        </div>

        <!-- ❤️ Corazones -->
        <div class="vidas-container">
          <q-icon
            v-for="n in maxVidas"
            :key="n"
            name="favorite"
            size="26px"
            :color="n <= vidas ? 'pink-5' : 'grey-6'"
            class="vida-icon"
          />
        </div>
      </q-card-section>

      <!-- 🕰 Tiempo -->
      <div class="flex flex-center q-my-sm">
        <div class="timer-container">
          <q-icon name="hourglass_empty" class="timer-icon" size="24px" />
          <span class="timer-text">{{ tiempoRestante }}s</span>
        </div>
      </div>

      <!-- 📊 Barra progreso -->
      <div class="progress-wrapper q-my-md flex justify-center">
        <div
          class="progress-chip"
          :class="{
            pulse:
              tiempoRestante <= (preguntaActual?.tiempo_segundos || 10) / 4,
          }"
        >
          <div
            class="progress-fill"
            :style="{ width: progresoAnimado + '%' }"
          ></div>
        </div>
      </div>

      <!-- 🧩 Pregunta -->
      <q-card-section class="text-center">
        <div class="pregunta-texto q-mb-lg">
          {{ preguntaActual.texto }}
        </div>

        <!-- Opciones -->
        <div class="column q-gutter-sm opciones-wrapper">
          <q-btn
            v-for="(resp, i) in preguntaActual.respuestas"
            :key="i"
            :label="resp.texto"
            no-caps
            :class="['opcion-btn', colorOpcion(i, resp)]"
            @click="seleccionarRespuesta(i, resp)"
            :disable="respondida"
          />
        </div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { api } from "boot/axios";

const $q = useQuasar();
const route = useRoute();
const router = useRouter();

const examen = ref(null);
const preguntas = ref([]);
const indiceActual = ref(0);
const tiempoRestante = ref(0);
const progresoAnimado = ref(100);
const seleccion = ref(null);
const respondida = ref(false);
const respuestaCorrecta = ref(null);
const loading = ref(true);
const idintento = ref(null);
const vidas = ref(3);
const maxVidas = 3;
let timer = null;
let intervalAnim = null;

const preguntaActual = computed(() => preguntas.value[indiceActual.value]);

// 🧩 Cargar examen e iniciar intento
async function loadExamen() {
  try {
    loading.value = true;
    const { idexamen } = route.params;

    const intentoRes = await api.post("/intentos", { idexamen });
    idintento.value = intentoRes.data.intento.idintento;

    const { data } = await api.get(`/examenes/${idexamen}`);
    examen.value = data;
    preguntas.value = data.preguntas || [];

    if (preguntas.value.length > 0) iniciarTiempo();
  } catch {
    $q.notify({ type: "negative", message: "Error cargando examen." });
  } finally {
    loading.value = false;
  }
}

// ⏱ Manejo de tiempo fluido
function iniciarTiempo() {
  clearInterval(timer);
  clearInterval(intervalAnim);
  if (!preguntaActual.value) return;

  const duracion = preguntaActual.value.tiempo_segundos || 10;
  tiempoRestante.value = duracion;
  progresoAnimado.value = 100;

  const start = Date.now();
  const end = start + duracion * 1000;

  // Animación de progreso
  intervalAnim = setInterval(() => {
    const now = Date.now();
    const progress = Math.max(0, ((end - now) / (duracion * 1000)) * 100);
    progresoAnimado.value = progress;
    if (progress <= 0) clearInterval(intervalAnim);
  }, 30);

  // Cuenta regresiva
  timer = setInterval(() => {
    if (tiempoRestante.value > 0) {
      tiempoRestante.value--;
    } else {
      procesarRespuesta(null, true);
    }
  }, 1000);
}

// 🟢 Selección de respuesta
async function seleccionarRespuesta(i, respuesta) {
  if (respondida.value) return;
  seleccion.value = i;
  respondida.value = false;
  await procesarRespuesta(respuesta, false);
}

// ✅ Procesar respuesta (incluye sin contestar)
async function procesarRespuesta(respuesta, porTiempo) {
  clearInterval(timer);
  clearInterval(intervalAnim);

  try {
    let data = { correcta: false };

    if (!respuesta) {
      await api.post(`/intentos/${idintento.value}/responder`, {
        idpregunta: preguntaActual.value.idpregunta,
        idrespuesta: null,
      });
      vidas.value--;
    } else {
      const res = await api.post(`/intentos/${idintento.value}/responder`, {
        idpregunta: preguntaActual.value.idpregunta,
        idrespuesta: respuesta.idrespuesta,
      });
      data = res.data;
      if (!data.correcta) vidas.value--;
    }

    respuestaCorrecta.value = obtenerCorrecta();
    respondida.value = true;

    if (porTiempo) {
      $q.notify({
        type: "negative",
        position: "top",
        message: "⏰ ¡Tiempo agotado!",
        timeout: 1200,
      });
    }

    setTimeout(() => {
      const esUltima = indiceActual.value >= preguntas.value.length - 1;
      if (!esUltima && vidas.value > 0) {
        siguientePregunta();
      } else {
        finalizarExamen();
      }
    }, 1200);
  } catch (err) {
    console.error("Error procesando respuesta:", err);
  }
}

// 🧠 Obtener id de la respuesta correcta
function obtenerCorrecta() {
  const correcta = preguntaActual.value.respuestas.find((r) => r.es_correcta);
  return correcta?.idrespuesta || null;
}

// 🎨 Colorear opción
function colorOpcion(i, resp) {
  if (!respondida.value) return "opcion-default";
  if (resp.idrespuesta === respuestaCorrecta.value) return "opcion-correcta";
  if (seleccion.value === i && resp.idrespuesta !== respuestaCorrecta.value)
    return "opcion-incorrecta";
  return "opcion-default";
}

// ⏭ Siguiente pregunta
function siguientePregunta() {
  if (indiceActual.value < preguntas.value.length - 1) {
    indiceActual.value++;
    seleccion.value = null;
    respondida.value = false;
    respuestaCorrecta.value = null;
    iniciarTiempo();
  } else {
    finalizarExamen();
  }
}

// 🧾 Finalizar intento
async function finalizarExamen() {
  clearInterval(timer);
  clearInterval(intervalAnim);
  try {
    const { data } = await api.post(`/intentos/${idintento.value}/finalizar`);
    $q.notify({
      type: data.aprobado ? "positive" : "warning",
      message: data.aprobado ? "🎉 Examen aprobado" : "💔 Examen finalizado",
    });
    router.push({
      name: "examen-resultado",
      params: { idintento: idintento.value },
    });
  } catch (err) {
    console.error("Error finalizando examen:", err);
  }
}

onMounted(() => loadExamen());
</script>

<style lang="scss" scoped>
// 🎨 Paleta compartida
$primary: #b83a2d;
$accent: #ff6b6b;
$secondary: #ecf0f1;
$bg-dark: #111836;
$bg-card: #19193b;

/* 🌌 Fondo general con animación */
.examen-play-page {
  min-height: 100vh;
  position: relative;
  background: radial-gradient(circle at 15% 0%, #222b55, $bg-dark 70%);
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  overflow: hidden;
}

/* Loader centrado por encima del fondo */
.loader-container {
  position: relative;
  z-index: 2;
  text-align: center;
  color: #fff;
}

/* ---------- Fondo burbujas ---------- */
.bubble-bg {
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}

.bubble {
  position: absolute;
  border-radius: 50%;
  opacity: 0.2;
  animation: bubbleFloat 20s infinite ease-in-out;

  &.bubble-1 {
    width: 140px;
    height: 140px;
    background: radial-gradient(circle, $accent, $primary);
    left: 8%;
    top: 12%;
  }

  &.bubble-2 {
    width: 110px;
    height: 110px;
    background: radial-gradient(circle, #f39c12, $accent);
    right: 10%;
    top: 20%;
    animation-delay: 4s;
  }

  &.bubble-3 {
    width: 260px;
    height: 260px;
    background: radial-gradient(circle, $primary, $bg-card);
    right: 15%;
    bottom: -8%;
    animation-delay: 8s;
  }

  &.bubble-4 {
    width: 90px;
    height: 90px;
    background: radial-gradient(circle, $accent, transparent);
    left: 22%;
    bottom: 10%;
    animation-delay: 12s;
  }
}

@keyframes bubbleFloat {
  0%,
  100% {
    transform: translateY(100vh) scale(0.8) rotate(0deg);
    opacity: 0;
  }
  20% {
    opacity: 0.35;
  }
  50% {
    transform: translateY(0) scale(1);
    opacity: 0.45;
  }
  80% {
    opacity: 0.25;
  }
  100% {
    transform: translateY(-25vh) scale(1.1) rotate(360deg);
    opacity: 0;
  }
}

/* ---------- Ondas inferiores ---------- */
.wave-bg {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 200px;
  background: linear-gradient(180deg, transparent, rgba(255, 107, 107, 0.08));
  z-index: 1;
  pointer-events: none;
}

.wave {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 200%;
  height: 100px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(184, 58, 45, 0.2),
    transparent,
    rgba(255, 107, 107, 0.24),
    transparent
  );
  animation: wave 16s ease-in-out infinite;
}

@keyframes wave {
  0%,
  100% {
    transform: translateX(-50%) rotate(0deg);
  }
  50% {
    transform: translateX(-50%) rotate(180deg);
  }
}

/* 📦 Tarjeta principal */
.quiz-card {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 750px;
  border-radius: 26px;
  background: radial-gradient(circle at 10% 0%, #26284e, $bg-card 60%);
  color: white;
  box-shadow: 0 25px 55px rgba(0, 0, 0, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(18px);
}

/* Encabezado */
.header-section {
  padding-top: 1rem;
  padding-bottom: 1.5rem;
  position: relative;
}

/* ❤️ Vidas */
.vidas-container {
  position: absolute;
  top: 8px;
  right: 14px;
  display: flex;
  gap: 4px;
}
.vida-icon {
  filter: drop-shadow(0 0 6px rgba(255, 100, 180, 0.7));
}

/* 💜 Título */
.titulo-examen {
  font-size: 2.1rem;
  font-weight: 900;
  color: #ffffff;
  text-transform: capitalize;
  text-shadow: 0 0 10px #a200dc, 0 0 20px #d86cff, 0 0 30px #c47bff;
  letter-spacing: 1px;
}

/* 🔹 Número de pregunta */
.pregunta-contador {
  font-size: 1.2rem;
  font-weight: 700;
  color: #e6d6ff;
  margin-top: 4px;
  text-shadow: 0 0 6px rgba(0, 0, 0, 0.7);
}
.pregunta-contador .numero {
  font-size: 1.6rem;
  font-weight: 900;
  margin: 0 6px;
  color: #ffffff;
  text-shadow: 0 0 12px #b86cff, 0 0 22px #a200dc;
}

/* 🧠 Pregunta */
.pregunta-texto {
  font-size: 1.6rem;
  font-weight: 700;
  color: #ffffff;
  margin-top: 10px;
  text-shadow: 0 0 10px #a200dc, 0 0 18px #000;
  letter-spacing: 0.3px;
}

/* ⏳ Timer */
.timer-container {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  padding: 6px 16px;
  box-shadow: 0 0 12px rgba(162, 0, 220, 0.55);
  font-size: 1rem;
  color: #fff;
  font-weight: 700;
}
.timer-icon {
  color: #fff;
  margin-right: 6px;
}
.timer-text {
  text-shadow: 0 0 8px #000;
}

/* 📊 Barra de progreso */
.progress-chip {
  width: 80%;
  max-width: 520px;
  height: 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.25);
  overflow: hidden;
  transition: all 0.3s ease;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, $primary, $accent);
  transition: width 0.05s linear;
}
.pulse {
  animation: pulseEffect 0.8s ease-in-out infinite alternate;
}
@keyframes pulseEffect {
  from {
    transform: scale(1);
    background: rgba(255, 120, 120, 0.5);
  }
  to {
    transform: scale(1.02);
    background: rgba(255, 0, 0, 0.7);
  }
}

/* 🎯 Opciones */
.opciones-wrapper {
  max-width: 580px;
  margin: 0 auto;
}

.opcion-btn {
  font-weight: 600;
  border-radius: 999px;
  padding: 12px 16px;
  font-size: 1.05rem;
  background: rgba(255, 255, 255, 0.12) !important;
  color: #fff !important;
  border: 1px solid rgba(255, 255, 255, 0.18) !important;
  transition: all 0.22s ease-in-out;
}
.opcion-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 0 14px rgba(184, 58, 45, 0.7);
}

/* ✅ Correcta */
.opcion-correcta {
  background: linear-gradient(145deg, #00ff66, #39ff14) !important;

  box-shadow: 0 0 25px rgba(57, 255, 20, 0.85);
}

/* ❌ Incorrecta */
.opcion-incorrecta {
  background: linear-gradient(145deg, #ff1a1a, #ff4d4d) !important;
  border-color: rgba(255, 26, 26, 0.8) !important;
  box-shadow: 0 0 22px rgba(255, 26, 26, 0.85);
}

/* ---------- Responsive ---------- */
@media (max-width: 768px) {
  .quiz-card {
    border-radius: 20px;
  }
  .titulo-examen {
    font-size: 1.7rem;
  }
  .pregunta-texto {
    font-size: 1.35rem;
  }
  .pregunta-contador {
    font-size: 1rem;
  }
  .pregunta-contador .numero {
    font-size: 1.4rem;
  }
  .progress-chip {
    width: 95%;
  }
}
</style>

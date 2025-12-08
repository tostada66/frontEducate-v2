<template>
  <q-page class="examen-resultado-page q-pa-none">
    <!-- 🔵 Fondo animado -->
    <div class="bubble-bg">
      <div class="bubble bubble-1" />
      <div class="bubble bubble-2" />
      <div class="bubble bubble-3" />
      <div class="bubble bubble-4" />
    </div>
    <div class="wave-bg">
      <div class="wave" />
    </div>

    <!-- 🧭 Hero del examen -->
    <div class="hero-encabezado">
      <img :src="unidadImagen" alt="Imagen unidad" class="hero-img" />

      <div class="hero-overlay">
        <div
          class="hero-content column items-start justify-end q-px-lg q-pb-md"
        >
          <div v-if="examen?.unidad" class="unidad-info q-mb-md">
            <div class="unidad-titulo">
              {{ examen.unidad.titulo || "Sin unidad" }}
            </div>
            <div class="unidad-curso">
              {{ examen.unidad.curso?.nombre || "Sin curso" }}
            </div>
          </div>
          <div v-else class="unidad-info q-mb-md">
            <div class="unidad-titulo">Cargando unidad...</div>
          </div>

          <q-btn
            class="boton-volver"
            glossy
            size="sm"
            unelevated
            icon="arrow_back"
            label="Volver a unidades"
            @click="volverUnidad"
          />
        </div>
      </div>
    </div>

    <!-- 📋 Resultados -->
    <div class="resultados-container">
      <q-card class="resultado-card shadow-6 q-pa-xl">
        <div class="text-h5 text-morado text-bold q-mb-md">
          ✨ Resultado del examen ✨
        </div>

        <q-separator color="grey-4" spaced />

        <div
          class="q-mt-md text-h4 text-bold estado-texto"
          :class="aprobado ? 'text-positive' : 'text-negative'"
        >
          {{ aprobado ? "¡Aprobado! 🎉" : "No aprobado 😞" }}
        </div>

        <!-- 🔹 Datos principales -->
        <div class="q-mt-lg row justify-evenly text-center q-col-gutter-lg">
          <div>
            <div class="text-morado text-bold">
              <q-icon name="bar_chart" /> Puntaje
            </div>
            <div class="text-h6 text-white">{{ puntaje }}%</div>
          </div>

          <div>
            <div class="text-morado text-bold">
              <q-icon name="schedule" /> Tiempo usado
            </div>
            <div class="text-h6 text-white">{{ tiempoFormateado }}</div>
          </div>

          <div>
            <div class="text-morado text-bold">
              <q-icon name="favorite" color="pink" /> Vidas
            </div>
            <div class="text-h6 text-white">{{ vidasRestantes }}</div>
          </div>
        </div>

        <!-- 🔸 Métricas extra -->
        <q-separator color="grey-4" spaced />

        <div class="q-mt-lg row justify-evenly text-center q-col-gutter-lg">
          <div>
            <div class="text-green text-bold">
              <q-icon name="check_circle" color="green-5" /> Correctas
            </div>
            <div class="text-h6 text-white">{{ correctas }}</div>
          </div>

          <div>
            <div class="text-red text-bold">
              <q-icon name="cancel" color="red-5" /> Incorrectas
            </div>
            <div class="text-h6 text-white">{{ incorrectas }}</div>
          </div>

          <div>
            <div class="text-grey-4 text-bold">
              <q-icon name="help_outline" color="grey-4" /> No respondidas
            </div>
            <div class="text-h6 text-white">{{ vacias }}</div>
          </div>
        </div>

        <q-separator color="grey-4" spaced />

        <!-- 🔘 Botones -->
        <div class="q-mt-xl flex justify-center q-gutter-md">
          <q-btn
            color="deep-purple-6"
            glossy
            icon="replay"
            label="Reintentar examen"
            @click="reintentarExamen"
            rounded
            class="btn-main"
          />
          <q-btn
            color="green-6"
            glossy
            icon="arrow_back"
            label="Volver a unidad"
            @click="volverUnidad"
            rounded
            class="btn-secondary"
          />
        </div>
      </q-card>
    </div>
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
const unidadImagen = ref("/images/unidad-placeholder.png");
const aprobado = ref(false);
const puntaje = ref(0);
const tiempoUsado = ref(0);
const vidasRestantes = ref(3);
const correctas = ref(0);
const incorrectas = ref(0);
const vacias = ref(0);

// ⏱ Formatear tiempo
const tiempoFormateado = computed(() => {
  const min = Math.floor(tiempoUsado.value / 60);
  const seg = tiempoUsado.value % 60;
  return `${min}m ${seg}s`;
});

// 📊 Cargar resultado
async function loadResultado() {
  try {
    const { idintento } = route.params;
    const { data } = await api.get(`/intentos/${idintento}`);
    examen.value = data.examen;
    puntaje.value = data.puntaje;
    tiempoUsado.value = data.tiempo_usado;
    vidasRestantes.value = data.vidas_restantes;
    aprobado.value = data.aprobado;

    correctas.value = data.correctas || 0;
    incorrectas.value = data.incorrectas || 0;
    vacias.value = data.vacias || 0;

    unidadImagen.value =
      data.examen?.unidad?.imagen_url ||
      data.examen?.unidad?.imagen ||
      "/images/unidad-placeholder.png";
  } catch (err) {
    console.error("❌ Error cargando resultado:", err);
    $q.notify({ type: "negative", message: "No se pudo cargar el resultado." });
  }
}

function volverUnidad() {
  const idunidad = examen.value?.unidad?.idunidad;
  const idcurso = examen.value?.unidad?.curso?.idcurso;
  if (idcurso && idunidad) {
    router.push({ name: "unidad-detalle", params: { idcurso, idunidad } });
  } else {
    router.back();
  }
}

function reintentarExamen() {
  router.push({
    name: "examen-play",
    params: { idexamen: examen.value.idexamen },
  });
}

onMounted(() => loadResultado());
</script>

<style lang="scss" scoped>
// 🎨 Paleta compartida
$primary: #b83a2d;
$accent: #ff6b6b;
$secondary: #ecf0f1;
$bg-dark: #111836;
$bg-card: #19193b;

/* 🌌 Fondo general con animación (mismo estilo que examen-play) */
.examen-resultado-page {
  min-height: 100vh;
  position: relative;
  background: radial-gradient(circle at 15% 0%, #222b55, $bg-dark 70%);
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  overflow: hidden;
  display: flex;
  flex-direction: column;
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

/* 🧭 Hero superior */
.hero-encabezado {
  position: relative;
  width: 100%;
  height: 260px;
  overflow: hidden;
  border-bottom: 3px solid rgba(162, 0, 220, 0.4);
  z-index: 2;
}
.hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(0.8);
}
.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.78), rgba(0, 0, 0, 0.25));
  display: flex;
  align-items: flex-end;
}
.hero-content {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  height: 100%;
}

/* 📘 Info unidad */
.unidad-info {
  margin-left: 5px;
}
.unidad-titulo {
  font-size: 2.2rem;
  font-weight: 900;
  color: #ffffff;
  text-transform: capitalize;
  text-shadow: 0 0 12px #a200dc, 0 0 25px #d86cff, 0 0 45px #c47bff;
}
.unidad-curso {
  font-size: 1.1rem;
  color: #ddd;
}

/* 🔙 Botón volver */
.boton-volver {
  background: linear-gradient(90deg, #00cc66, #32ff7e) !important;
  color: #fff !important;
  font-weight: 600;
  border-radius: 999px;
  box-shadow: 0 0 8px rgba(57, 255, 20, 0.4);
  transition: all 0.3s ease;
}
.boton-volver:hover {
  transform: translateY(-1px);
}

/* 🧾 Contenedor de la tarjeta */
.resultados-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  position: relative;
  z-index: 2;
}

/* 📊 Tarjeta principal (similar a quiz-card) */
.resultado-card {
  max-width: 750px;
  width: 100%;
  border-radius: 26px;
  padding: 40px;
  background: radial-gradient(circle at 10% 0%, #26284e, $bg-card 60%);
  color: white;
  box-shadow: 0 25px 55px rgba(0, 0, 0, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(18px);
}

/* Textos */
.text-morado {
  color: $secondary;
  text-shadow: 0 0 8px rgba(0, 0, 0, 0.6);
}
.estado-texto {
  margin-bottom: 8px;
}
.text-positive {
  color: #00ff88 !important;
  text-shadow: 0 0 10px #39ff14;
}
.text-negative {
  color: #ff4d4d !important;
  text-shadow: 0 0 10px #ff1a1a;
}

/* Bloques de info */
.resultado-card .row > div {
  background: rgba(255, 255, 255, 0.06);
  padding: 16px 24px;
  border-radius: 16px;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}
.resultado-card .row > div:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 18px rgba(184, 58, 45, 0.7);
}

/* Botones */
.q-btn {
  font-weight: 600;
  border-radius: 999px;
  padding: 10px 24px;
  transition: all 0.25s ease;
}
.btn-main {
  background: linear-gradient(135deg, $primary, $accent) !important;
  box-shadow: 0 0 15px rgba(184, 58, 45, 0.7);
  color: #fff !important;
}
.btn-secondary {
  background: rgba(255, 255, 255, 0.08) !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  color: $secondary !important;
}
.q-btn:hover {
  transform: translateY(-1px);
}

/* Separadores */
.q-separator {
  opacity: 0.25;
  margin: 10px 0;
  border-color: rgba(255, 255, 255, 0.2);
}

/* ---------- Responsive ---------- */
@media (max-width: 768px) {
  .resultado-card {
    border-radius: 20px;
    padding: 28px 18px;
  }
  .unidad-titulo {
    font-size: 1.7rem;
  }
  .resultados-container {
    padding: 40px 10px;
  }
}
</style>

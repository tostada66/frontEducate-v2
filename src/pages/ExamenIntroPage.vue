<template>
  <q-page class="examen-inicio-page">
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

    <!-- 🧭 HERO ENCABEZADO -->
    <div class="hero-encabezado">
      <img :src="unidadImagen" alt="Imagen de la unidad" class="hero-img" />
      <div class="hero-overlay">
        <div
          class="hero-content column items-start justify-end q-px-lg q-pb-md"
        >
          <div v-if="examen?.unidad" class="unidad-info q-mb-md">
            <div class="unidad-titulo">
              {{ examen.unidad.titulo || "Sin unidad" }}
            </div>
            <div class="unidad-curso">
              Curso: {{ examen.unidad.curso?.nombre || "Sin curso" }}
            </div>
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

    <!-- 📋 TARJETA DE INFORMACIÓN DEL EXAMEN -->
    <div class="examen-container">
      <q-card class="shadow-6 examen-card">
        <div class="text-h4 text-morado text-bold q-mb-md text-center">
          ✨ {{ examen?.titulo || "Examen sin título" }} ✨
        </div>
        <div class="text-body1 text-light text-center q-mb-md">
          {{ examen?.descripcion || "Sin descripción disponible." }}
        </div>

        <q-separator color="grey-4" spaced />

        <!-- 🔹 Estadísticas -->
        <div class="q-mt-lg row justify-evenly text-center q-col-gutter-lg">
          <div>
            <div class="text-morado text-bold stat-label">
              <q-icon name="schedule" class="q-mr-xs" /> Duración
            </div>
            <div class="text-h6 text-white">
              {{ (examen?.duracion_segundos / 60).toFixed(0) }} min
            </div>
          </div>

          <div>
            <div class="text-morado text-bold stat-label">
              <q-icon name="favorite" class="q-mr-xs" /> Vidas
            </div>
            <div class="text-h6 text-white">{{ examen?.vidas }}</div>
          </div>

          <div>
            <div class="text-morado text-bold stat-label">
              <q-icon name="bar_chart" class="q-mr-xs" /> Aprobación
            </div>
            <div class="text-h6 text-white">
              {{ examen?.minimo_aprobacion }}%
            </div>
          </div>
        </div>

        <q-separator color="grey-4" spaced />

        <!-- 🎯 BOTONES -->
        <div class="q-mt-xl flex justify-center q-gutter-md botones-acciones">
          <q-btn
            class="btn-main"
            color="deep-purple-6"
            glossy
            icon="play_arrow"
            label="Comenzar intento"
            @click="goToPlay"
            rounded
            size="lg"
          />

          <!-- 📊 Solo visible para profesores -->
          <q-btn
            v-if="auth.isProfessor"
            class="btn-secondary"
            color="purple-6"
            glossy
            icon="bar_chart"
            label="Ver estadísticas"
            @click="goToEstadisticas"
            rounded
            size="lg"
          />
        </div>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { api } from "boot/axios";
import { useAuthStore } from "src/stores/auth";

const $q = useQuasar();
const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const examen = ref(null);
const unidadImagen = ref("/images/unidad-placeholder.png");

async function loadExamen() {
  try {
    const { idexamen } = route.params;
    const { data } = await api.get(`/examenes/${idexamen}`);
    examen.value = data;
    unidadImagen.value =
      data.unidad?.imagen_url ||
      data.unidad?.imagen ||
      "/images/unidad-placeholder.png";
  } catch (err) {
    console.error("❌ Error cargando examen:", err);
    $q.notify({ type: "negative", message: "No se pudo cargar el examen." });
  }
}

function goToPlay() {
  router.push({
    name: "examen-play",
    params: { idexamen: examen.value.idexamen },
  });
}

function goToEstadisticas() {
  router.push({
    name: "examen-estadisticas",
    params: { idexamen: examen.value.idexamen },
  });
}

function volverUnidad() {
  const idunidad = examen.value?.idunidad || examen.value?.unidad?.idunidad;
  const idcurso = examen.value?.unidad?.curso?.idcurso || examen.value?.idcurso;
  if (idcurso && idunidad) {
    router.push({
      name: "unidad-detalle",
      params: { idcurso, idunidad },
    });
  } else {
    router.back();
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

/* 🌌 Página con fondo oscuro */
.examen-inicio-page {
  background: radial-gradient(circle at 15% 0%, #222b55, #111836 60%);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

/* ---------- Fondo dinámico: burbujas ---------- */
.bubble-bg {
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}

.bubble {
  position: absolute;
  border-radius: 50%;
  opacity: 0.18;
  animation: bubbleFloat 22s infinite ease-in-out;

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
    top: 18%;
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
    opacity: 0.3;
  }
  50% {
    transform: translateY(0) scale(1);
    opacity: 0.4;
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
  background: linear-gradient(180deg, transparent, rgba(255, 107, 107, 0.06));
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
    rgba(184, 58, 45, 0.18),
    transparent,
    rgba(255, 107, 107, 0.22),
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

/* Contenido por encima del fondo dinámico */
.hero-encabezado,
.examen-container {
  position: relative;
  z-index: 2;
}

/* 🧭 HERO */
.hero-encabezado {
  width: 100%;
  height: 260px;
  overflow: hidden;
  border-bottom: 2px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
}
.hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(0.65);
}
.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top right,
    rgba(5, 7, 29, 0.9),
    rgba(24, 17, 54, 0.7),
    rgba(5, 7, 29, 0.2)
  );
  display: flex;
  align-items: flex-end;
  justify-content: flex-start;
}
.hero-content {
  width: 100%;
  height: 100%;
}

/* 🧾 Unidad */
.unidad-info {
  max-width: 700px;
}
.unidad-titulo {
  font-size: 2.3rem;
  font-weight: 900;
  color: #ffffff;
  text-shadow: 0 0 14px #a200dc, 0 0 32px #ff6bff;
}
.unidad-curso {
  font-size: 1.1rem;
  color: #e5d9ff;
  text-shadow: 0 0 6px rgba(0, 0, 0, 0.7);
}

/* 🔙 Botón volver */
.boton-volver {
  background: linear-gradient(120deg, #00cc66, #39ff14) !important;
  color: #fff !important;
  font-weight: 600 !important;
  border-radius: 999px !important;
  box-shadow: 0 0 16px rgba(57, 255, 20, 0.65) !important;
  text-transform: none !important;
  transition: all 0.25s ease !important;

  &:hover {
    transform: translateY(-1px) scale(1.03);
    box-shadow: 0 0 24px rgba(57, 255, 20, 0.9) !important;
  }
}

/* 📊 Tarjeta principal */
.examen-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 16px 80px;
}
.examen-card {
  max-width: 900px;
  width: 100%;
  border-radius: 26px;
  padding: 40px 40px 48px;
  background: radial-gradient(circle at 10% 0%, #26284e, #19193b 60%, #111836);
  color: white;
  box-shadow: 0 26px 60px rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(18px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  animation: fadeInUp 0.8s ease;
}
@keyframes fadeInUp {
  from {
    transform: translateY(25px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Título */
.text-h4 {
  font-size: 1.9rem;
  text-shadow: 0 0 12px #b86cff, 0 0 26px #a200dc;
}

/* Textos */
.text-morado {
  color: #e0c7ff;
}
.text-light {
  color: #f0e7ff;
  text-shadow: 0 0 6px rgba(0, 0, 0, 0.7);
}

/* Etiquetas de stats */
.stat-label {
  font-size: 0.95rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

/* Separador */
.q-separator {
  opacity: 0.3;
  border-color: rgba(255, 255, 255, 0.18);
}

/* 🎯 Botones principales */
.btn-main {
  padding: 0.75rem 1.9rem !important;
  background: linear-gradient(135deg, $primary, $accent) !important;
  border-radius: 999px !important;
  border: none !important;
  color: #fff !important;
  font-weight: 700 !important;
  text-transform: none !important;
  box-shadow: 0 0 22px rgba(184, 58, 45, 0.75) !important;
  text-shadow: 0 0 8px rgba(0, 0, 0, 0.7);
  transition: all 0.25s ease !important;

  &:hover {
    transform: translateY(-1px) scale(1.04);
    box-shadow: 0 0 32px rgba(184, 58, 45, 0.95) !important;
  }
}

.btn-secondary {
  padding: 0.75rem 1.8rem !important;
  border-radius: 999px !important;
  background: rgba(255, 255, 255, 0.06) !important;
  border: 1px solid rgba(255, 255, 255, 0.22) !important;
  color: #e8ddff !important;
  font-weight: 600 !important;
  text-transform: none !important;
  box-shadow: 0 0 18px rgba(141, 115, 255, 0.6) !important;
  transition: all 0.25s ease !important;

  &:hover {
    background: rgba(255, 255, 255, 0.12) !important;
    border-color: #d2a8ff !important;
    transform: translateY(-1px) scale(1.03);
  }
}

.botones-acciones {
  flex-wrap: wrap;
}

/* ---------- Responsive ---------- */
@media (max-width: 768px) {
  .hero-encabezado {
    height: 220px;
  }

  .unidad-titulo {
    font-size: 1.8rem;
  }

  .examen-card {
    padding: 28px 18px 32px;
    border-radius: 20px;
  }

  .botones-acciones {
    flex-direction: column;
    align-items: stretch;

    .btn-main,
    .btn-secondary {
      width: 100%;
      justify-content: center;
    }
  }
}
</style>

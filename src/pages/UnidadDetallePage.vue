<template>
  <q-page class="unidad-page">
    <!-- 🌌 Fondo animado -->
    <div class="bubble-bg">
      <div class="bubble bubble-1"></div>
      <div class="bubble bubble-2"></div>
      <div class="bubble bubble-3"></div>
      <div class="bubble bubble-4"></div>
    </div>

    <div class="wave-bg">
      <div class="wave"></div>
    </div>

    <div class="unidad-content">
      <!-- 🖼️ HERO -->
      <div v-if="unidad" class="unidad-hero">
        <img
          :src="fixUrlUnidad(unidad)"
          alt="Imagen de la unidad"
          class="unidad-hero-img"
        />

        <div class="unidad-hero-overlay">
          <!-- 🔙 Botón volver -->
          <div class="volver-container">
            <q-btn
              flat
              no-caps
              label="Volver al catálogo"
              class="boton-volver"
              @click="goBack"
            />
          </div>

          <!-- Título -->
          <h2 class="unidad-titulo">
            <span class="unidad-label">Unidad:</span>
            {{ unidad?.titulo }}
          </h2>
        </div>
      </div>

      <!-- 🔷 Vista profesor debajo del hero -->
      <div v-if="auth.isProfessor" class="unidad-banner-profesor">
        Vista previa de la unidad (Profesor)
      </div>

      <!-- 📋 CARD PRINCIPAL DE INFORMACIÓN -->
      <q-card v-if="unidad" flat bordered class="unidad-info-card q-pa-lg">
        <!-- Fila de info principal -->
        <div class="row q-col-gutter-md info-row">
          <!-- Curso -->
          <div class="col-12 col-md-4 info-box">
            <div class="info-text">
              <span class="info-label">Curso:</span>
              <span class="info-value">
                {{ unidad.curso?.nombre || "Sin curso" }}
              </span>
            </div>
          </div>

          <!-- Duración -->
          <div class="col-12 col-md-4 info-box">
            <div class="info-text">
              <span class="info-label">Duración:</span>
              <span class="info-value">
                {{ formatearDuracion(unidad.duracion_total) }}
              </span>
            </div>
          </div>

          <!-- Clases -->
          <div class="col-12 col-md-4 info-box">
            <div class="info-text">
              <span class="info-label">Clases:</span>
              <span class="info-value">
                {{ unidad.clases?.length || 0 }}
              </span>
            </div>
          </div>
        </div>

        <!-- Descripción en una sola línea -->
        <div class="descripcion-row q-mt-sm">
          <div class="info-text descripcion-inline">
            <span class="info-label">Descripción:</span>
            <span class="info-value">
              {{ unidad.descripcion || "Sin descripción" }}
            </span>
          </div>
        </div>

        <!-- Examen -->
        <div class="row items-center q-gutter-md q-mt-md">
          <q-btn
            v-if="puedeDarExamen"
            no-caps
            class="boton-examen"
            :label="
              auth.isProfessor || auth.isAdmin
                ? 'Ver examen'
                : 'Realizar examen'
            "
            @click="irAExamen"
          />
        </div>
      </q-card>

      <!-- 🟣 Filtros -->
      <div class="filtros-wrapper q-mt-lg q-mb-md">
        <q-chip
          v-for="f in filtros"
          :key="f.value"
          clickable
          :class="[
            'chip-filtro',
            { 'chip-filtro-activo': filtroActual === f.value },
          ]"
          @click="filtroActual = f.value"
        >
          {{ f.label }}
        </q-chip>
      </div>

      <!-- 📘 Clases -->
      <div v-if="mostrarClases" class="seccion-contenido q-pa-lg">
        <div class="seccion-titulo">📚 Clases de esta unidad</div>

        <q-list
          bordered
          separator
          class="clases-list"
          v-if="unidad?.clases?.length"
        >
          <q-item
            v-for="clase in unidad.clases"
            :key="clase.idclase"
            clickable
            v-ripple
            class="clase-card"
            @click="abrirClase(clase)"
          >
            <!-- Miniatura del primer video de la clase -->
            <q-item-section avatar>
              <q-avatar square size="120px" class="thumb-container">
                <img
                  :src="getMiniatura(clase)"
                  class="thumb-img"
                  alt="miniatura clase"
                />
                <div class="thumb-duration">
                  {{ getDuracionClase(clase) }}
                </div>
              </q-avatar>
            </q-item-section>

            <!-- Info de la clase -->
            <q-item-section>
              <q-item-label class="titulo-clase">
                {{ clase.titulo }}
              </q-item-label>
              <q-item-label caption class="desc-clase">
                {{ clase.descripcion || "Sin descripción" }}
              </q-item-label>
            </q-item-section>
          </q-item>
        </q-list>

        <div v-else class="texto-vacio">
          No se encontraron clases registradas en esta unidad.
        </div>
      </div>

      <!-- 🎮 Juegos -->
      <div v-if="mostrarJuegos" class="seccion-contenido q-pa-lg">
        <div class="seccion-titulo">🎮 Juegos de esta unidad</div>

        <div v-if="juegos.length" class="row q-col-gutter-lg">
          <div
            v-for="j in juegos"
            :key="j.idcursojuego"
            class="col-12 col-md-6 col-lg-4"
          >
            <q-card class="juego-card cursor-pointer" @click="abrirJuego(j)">
              <q-img
                :src="j.imagen_url || '/images/juego-placeholder.png'"
                height="150px"
                spinner-color="primary"
              />

              <q-card-section>
                <div class="juego-titulo">
                  {{ j.nombre_tema || j.juego?.nombre }}
                </div>

                <div class="juego-detalle">
                  Nivel {{ j.nivel || 1 }} ·
                  <span :class="j.activo ? 'estado-activo' : 'estado-inactivo'">
                    {{ j.activo ? "Activo" : "Inactivo" }}
                  </span>
                </div>
              </q-card-section>
            </q-card>
          </div>
        </div>

        <div v-else class="texto-vacio">
          No hay juegos registrados en esta unidad.
        </div>
      </div>

      <!-- Loader -->
      <div class="row justify-center q-mt-lg" v-if="loading">
        <q-spinner-dots color="white" size="40px" />
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { api } from "boot/axios";
import { useRoute, useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { useAuthStore } from "src/stores/auth";

const $q = useQuasar();
const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const unidad = ref(null);
const juegos = ref([]);
const loading = ref(false);

/* 🎯 Filtros */
const filtroActual = ref("todos");
const filtros = [
  { label: "Todos", value: "todos" },
  { label: "Clases", value: "clases" },
  { label: "Juegos", value: "juegos" },
];

const mostrarClases = computed(
  () => filtroActual.value === "todos" || filtroActual.value === "clases"
);
const mostrarJuegos = computed(
  () => filtroActual.value === "todos" || filtroActual.value === "juegos"
);

/* 📌 Miniatura del video de la clase */
function getMiniatura(clase) {
  const video = (clase.contenidos || []).find((c) => c.tipo === "video");
  if (!video) return "/images/video-placeholder.png";
  return video.miniatura_publica || video.archivo;
}

/* ⏱ Duración del video de la clase */
function getDuracionClase(clase) {
  const video = (clase.contenidos || []).find((c) => c.tipo === "video");
  if (!video?.duracion) return "0:00";

  const s = Number(video.duracion);
  const m = Math.floor(s / 60);
  const sec = String(s % 60).padStart(2, "0");

  return `${m}:${sec}`;
}

/* 📌 Fix imagen */
function fixUrlUnidad(u) {
  if (!u) return "/images/unidad-placeholder.png";
  if (u.imagen_url) return u.imagen_url;
  if (u.imagen) return `http://127.0.0.1:8000/storage/${u.imagen}`;
  return "/images/unidad-placeholder.png";
}

/* 🕒 Duración total de la unidad */
function formatearDuracion(segundos) {
  if (!segundos || segundos === 0) return "0s";

  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  const s = segundos % 60;

  if (h > 0)
    return `${h}:${m.toString().padStart(2, "0")}:${s
      .toString()
      .padStart(2, "0")}`;
  if (m > 0) return `${m}:${s.toString().padStart(2, "0")}`;
  return `${s}s`;
}

/* 📦 Cargar unidad */
async function loadUnidad() {
  loading.value = true;
  try {
    const { idcurso, idunidad } = route.params;
    const { data } = await api.get(`/cursos/${idcurso}/unidades/${idunidad}`);
    unidad.value = data;
    await loadJuegos(idunidad);
  } catch (err) {
    $q.notify({ type: "negative", message: "Error cargando unidad" });
  } finally {
    loading.value = false;
  }
}

async function loadJuegos(idunidad) {
  try {
    const { data } = await api.get(`/juegos/unidad/${idunidad}`);
    juegos.value = data.data || [];
  } catch (_) {}
}

/* 🔙 Volver */
function goBack() {
  router.push({ name: "catalogo-cursos" });
}

/* 🎬 Abrir clase */
function abrirClase(clase) {
  const video = (clase.contenidos || []).find((c) => c.tipo === "video");

  const destino = auth.isProfessor
    ? "profesor-contenido-detalle"
    : auth.isAdmin
    ? "admin-contenido-detalle"
    : "contenido-detalle";

  if (!video) {
    return $q.notify({
      type: "warning",
      message: "Esta clase no tiene video.",
    });
  }

  router.push({
    name: destino,
    params: {
      idcurso: route.params.idcurso,
      idunidad: route.params.idunidad,
      idclase: clase.idclase,
      idcontenido: video.idcontenido,
    },
  });
}

/* 🎮 Abrir juego */
function abrirJuego(juego) {
  if (!juego.activo)
    return $q.notify({
      type: "warning",
      message: "Este juego aún no está activo.",
    });

  router.push({
    name: "juego-inicio",
    params: {
      idcurso: route.params.idcurso,
      idunidad: route.params.idunidad,
      idcursojuego: juego.idcursojuego,
    },
  });
}

/* 🧠 Examen */
const puedeDarExamen = computed(() => {
  const u = unidad.value;
  if (!u?.tiene_examen) return false;
  if (auth.isStudent && u?.matriculado) return true;
  if (auth.isProfessor || auth.isAdmin) return true;
  return false;
});

function irAExamen() {
  const examen = unidad.value?.examen;
  if (!examen)
    return $q.notify({
      type: "warning",
      message: "Esta unidad no tiene examen disponible.",
    });

  router.push({
    name: "examen-intro",
    params: {
      idcurso: route.params.idcurso,
      idunidad: route.params.idunidad,
      idexamen: examen.idexamen,
    },
    query: auth.isProfessor || auth.isAdmin ? { preview: true } : {},
  });
}

onMounted(() => loadUnidad());
</script>

<style lang="scss" scoped>
@use "sass:color";

// Variables de colores (mismas que en register-page)
$primary: #b83a2d;
$accent: #ff6b6b;
$secondary: #ecf0f1;
$neutral: #7f8c8d;
$bg-dark: #111836;
$bg-card: #19193b;
$warning: #f39c12;

.unidad-page {
  min-height: 100vh;
  background: $bg-dark;
  position: relative;
  overflow-x: hidden;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;

  /* ✨ capa de “lucesitas” que se mueven (más visible) */
  &::before {
    content: "";
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 1; // 🔼 por encima de bubbles/waves
    background-image: radial-gradient(
        circle,
        rgba(255, 255, 255, 0.4) 0,
        transparent 2px
      ),
      radial-gradient(circle, rgba(255, 107, 107, 0.45) 0, transparent 2px),
      radial-gradient(circle, rgba(140, 198, 255, 0.4) 0, transparent 2px);
    background-size: 120px 120px, 180px 180px, 200px 200px; // 🔼 más densas
    background-position: 0 0, 60px 100px, -40px 60px;
    opacity: 0.75; // 🔼
    animation: twinkleMove 18s linear infinite alternate;
  }
}

.unidad-content {
  position: relative;
  z-index: 3; // por encima de todo el fondo
}

/* ---------- Fondo animado ---------- */

.bubble-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0; // 🔽 ahora debajo de las luces
  pointer-events: none;
}

.bubble {
  position: absolute;
  border-radius: 50%;
  opacity: 0.1;
  animation: bubbleFloat 20s infinite ease-in-out;

  &.bubble-1 {
    width: 120px;
    height: 120px;
    background: radial-gradient(circle, $accent, $primary);
    left: 10%;
    animation-delay: 0s;
  }

  &.bubble-2 {
    width: 80px;
    height: 80px;
    background: radial-gradient(circle, $warning, $accent);
    left: 80%;
    animation-delay: 5s;
  }

  &.bubble-3 {
    width: 200px;
    height: 200px;
    background: radial-gradient(circle, $primary, $bg-card);
    left: 60%;
    animation-delay: 10s;
  }

  &.bubble-4 {
    width: 60px;
    height: 60px;
    background: radial-gradient(circle, $accent, transparent);
    left: 30%;
    animation-delay: 15s;
  }
}

@keyframes bubbleFloat {
  0%,
  100% {
    transform: translateY(100vh) scale(0) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 0.1;
    transform: scale(1);
  }
  90% {
    opacity: 0.1;
  }
  100% {
    transform: translateY(-20vh) scale(1.2) rotate(360deg);
    opacity: 0;
  }
}

/* ✨ animación de lucesitas */
@keyframes twinkleMove {
  0% {
    transform: translate3d(0, 0, 0);
    opacity: 0.55;
  }
  50% {
    transform: translate3d(-50px, 35px, 0);
    opacity: 0.95;
  }
  100% {
    transform: translate3d(50px, -35px, 0);
    opacity: 0.6;
  }
}

/* Ondas de fondo */

.wave-bg {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 200px;
  background: linear-gradient(180deg, transparent, rgba(255, 107, 107, 0.05));
  z-index: 0; // 🔽 igual que bubbles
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
    rgba(184, 58, 45, 0.1),
    transparent,
    rgba(255, 107, 107, 0.1),
    transparent
  );
  animation: wave 15s ease-in-out infinite;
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

/* ---------- HERO ---------- */

.unidad-hero {
  position: relative;
  width: 100%;
  height: 260px;
  overflow: hidden;
  margin-bottom: 0.5rem;
}

.unidad-hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.unidad-hero-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 16px 30px 40px 30px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.55), transparent);
}

/* Botón volver estilo glass */
.boton-volver {
  padding: 0.6rem 1.3rem !important;
  background: rgba(255, 255, 255, 0.06) !important;
  border: 1px solid rgba(255, 255, 255, 0.25) !important;
  border-radius: 12px !important;
  color: $accent !important;
  font-size: 0.95rem !important;
  font-weight: 500 !important;
  text-transform: none !important;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.12) !important;
    border-color: $accent !important;
    color: $primary !important;
    transform: translateY(-1px) !important;
  }
}

.unidad-titulo {
  font-size: 2.1rem;
  font-weight: 600;
  margin: 0;
  line-height: 1.15;
  background: linear-gradient(135deg, $secondary, $accent);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.unidad-label {
  font-weight: 400;
  opacity: 0.9;
}

/* Banner profesor */
.unidad-banner-profesor {
  max-width: 1200px;
  margin: 0.5rem auto 0;
  text-align: center;
  padding: 0.4rem 0.8rem;
  border-radius: 999px;
  font-size: 0.9rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: $secondary;
}

/* ---------- CARD PRINCIPAL ---------- */

.unidad-info-card {
  background: rgba(25, 25, 59, 0.9);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  padding: 1.7rem 2rem;
  width: 95%;
  max-width: 1200px;
  margin: 0.8rem auto 1.5rem auto;
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 25px 45px rgba(0, 0, 0, 0.3);
  color: $secondary;
  position: relative;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 107, 107, 0.5),
      transparent
    );
    border-radius: 20px 20px 0 0;
  }
}

.info-row {
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  padding-bottom: 0.6rem;
  margin-bottom: 0.4rem;
}

.info-box {
  display: flex;
  align-items: center;
  margin-bottom: 0.4rem;
}

.info-text {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px;
}

.info-label {
  font-weight: 600;
  color: $secondary;
  margin-right: 6px;
  font-size: 1.05rem;
}

.info-value {
  color: color.adjust($secondary, $lightness: 5%);
  font-size: 1.05rem;
}

/* Descripción */
.descripcion-row {
  display: flex;
  align-items: flex-start;
  margin-top: 4px;
}

.descripcion-inline {
  flex: 1;

  .info-value {
    font-size: 1rem;
    color: color.adjust($secondary, $lightness: 8%);
  }
}

/* Botón examen estilo submit */
.boton-examen {
  padding: 0.9rem 1.6rem !important;
  background: linear-gradient(135deg, $primary, $accent) !important;
  border-radius: 12px !important;
  border: none !important;
  color: white !important;
  font-size: 1rem !important;
  font-weight: 600 !important;
  text-transform: none !important;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.3),
      transparent
    );
    transition: left 0.6s ease;
  }

  &:hover {
    transform: translateY(-2px) !important;
    box-shadow: 0 15px 35px rgba(184, 58, 45, 0.4) !important;

    &::before {
      left: 100%;
    }
  }

  &:active {
    transform: translateY(0) !important;
  }
}

/* ---------- Filtros ---------- */

.filtros-wrapper {
  text-align: center;
}

.chip-filtro {
  font-size: 0.95rem;
  padding: 8px 16px !important;
  border-radius: 999px !important;
  margin: 0 4px;
  background: rgba(255, 255, 255, 0.05) !important;
  border: 1px solid rgba(255, 255, 255, 0.18) !important;
  color: $secondary !important;
  text-transform: none;
  transition: all 0.25s ease;
}

.chip-filtro-activo {
  background: linear-gradient(135deg, $primary, $accent) !important;
  border-color: transparent !important;
  color: white !important;
  box-shadow: 0 10px 25px rgba(184, 58, 45, 0.4);
}

/* ---------- Secciones (Clases / Juegos) ---------- */

.seccion-contenido {
  max-width: 1200px;
  margin: 0 auto 0.5rem auto;
}

.seccion-titulo {
  color: $secondary;
  font-size: 1.3rem;
  font-weight: 500;
  margin-bottom: 0.9rem;
}

/* Lista de clases */
.clases-list {
  border-radius: 16px;
  background: rgba(25, 25, 59, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.35);
}

/* Tarjeta de clase */
.clase-card {
  padding: 14px;
  border-radius: 14px;
  transition: 0.25s;
}

.clase-card:hover {
  background: rgba(255, 255, 255, 0.06);
  transform: translateY(-3px);
}

.thumb-container {
  border-radius: 12px;
  overflow: hidden;
  position: relative;
}

.thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 12px;
}

.thumb-duration {
  position: absolute;
  bottom: 6px;
  right: 6px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  font-size: 0.75rem;
  padding: 2px 6px;
  border-radius: 4px;
}

.titulo-clase {
  font-weight: 600;
  font-size: 1.05rem;
  color: $secondary;
  margin-bottom: 6px;
}

.desc-clase {
  font-size: 0.85rem;
  color: $neutral;
}

/* Juegos */
.juego-card {
  border-radius: 16px;
  background: rgba(25, 25, 59, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.35);
  transition: 0.2s;

  &:hover {
    transform: translateY(-6px);
    box-shadow: 0 20px 45px rgba(0, 0, 0, 0.5);
  }
}

.juego-titulo {
  color: $secondary;
  font-size: 1.05rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.juego-detalle {
  font-size: 0.85rem;
  color: $neutral;
}

.estado-activo {
  color: #2ecc71;
}

.estado-inactivo {
  color: #e74c3c;
}

/* Texto vacío */
.texto-vacio {
  text-align: center;
  color: $neutral;
  margin-top: 1rem;
}

/* ---------- Responsive ---------- */

@media (max-width: 768px) {
  .unidad-hero {
    height: 220px;
  }

  .unidad-titulo {
    font-size: 1.7rem;
  }

  .unidad-info-card {
    padding: 1.4rem 1.2rem;
  }

  .seccion-contenido {
    padding: 0 0.6rem;
  }

  .chip-filtro {
    margin-bottom: 0.4rem;
  }
}

@media (max-width: 480px) {
  .unidad-info-card {
    width: 94%;
  }

  .unidad-titulo {
    font-size: 1.5rem;
  }

  .boton-volver {
    padding: 0.5rem 1rem !important;
  }
}
</style>

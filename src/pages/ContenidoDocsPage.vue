<!-- src/pages/ContenidoDocsPage.vue -->
<template>
  <q-page class="contenido-docs-page">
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

    <div class="contenido-docs-inner q-pa-md">
      <!-- 🔷 Aviso modo profesor -->
      <div v-if="isProfesor" class="banner-rol banner-rol-profesor q-mb-md">
        <q-icon name="visibility" class="q-mr-xs" />
        Vista previa del documento (Profesor)
      </div>

      <!-- Loader -->
      <div v-if="loading" class="row justify-center q-mt-lg">
        <q-spinner-dots color="white" size="40px" />
      </div>

      <!-- Contenido -->
      <div v-else class="panel-docs q-pa-lg">
        <!-- Título -->
        <div class="doc-header q-mb-md">
          <div class="doc-title">
            {{ contenido?.titulo }}
          </div>
          <div class="doc-description">
            {{ contenido?.descripcion }}
          </div>
        </div>

        <!-- 🖼️ Imagen -->
        <div v-if="contenido?.tipo === 'imagen'" class="q-mb-lg">
          <q-img
            :src="contenido?.archivo"
            spinner-color="white"
            class="doc-image"
            @click="zoomImg = true"
          />

          <!-- Fullscreen para zoom -->
          <q-dialog v-model="zoomImg" maximized>
            <q-card class="doc-zoom-card">
              <q-img
                :src="contenido?.archivo"
                fit="contain"
                class="doc-zoom-img"
              >
                <template #append>
                  <q-btn
                    dense
                    flat
                    round
                    color="white"
                    icon="close"
                    class="btn-close-zoom"
                    v-close-popup
                  />
                </template>
              </q-img>
            </q-card>
          </q-dialog>
        </div>

        <!-- 📄 Documento -->
        <div v-else-if="contenido?.tipo === 'documento'" class="q-mb-lg">
          <q-card class="doc-card q-pa-md">
            <div class="doc-card-title q-mb-sm">Vista previa del documento</div>

            <!-- PDF directo -->
            <div
              v-if="contenido?.archivo?.toLowerCase().endsWith('.pdf')"
              class="doc-frame-wrapper"
            >
              <iframe
                :src="contenido?.archivo"
                width="100%"
                height="600px"
                class="doc-frame"
              ></iframe>
            </div>

            <!-- Word/Excel/PPT con Google Docs Viewer SOLO si no es local -->
            <div
              v-else-if="
                isOfficeDoc(contenido?.archivo) &&
                !isLocalUrl(contenido?.archivo)
              "
              class="doc-frame-wrapper"
            >
              <iframe
                :src="`https://docs.google.com/gview?url=${encodeURIComponent(
                  contenido?.archivo
                )}&embedded=true`"
                width="100%"
                height="600px"
                class="doc-frame"
              ></iframe>
            </div>

            <!-- Si es Office local u otro tipo -->
            <div v-else class="row items-center q-col-gutter-md">
              <div class="col-auto">
                <q-avatar
                  size="64px"
                  :color="getDocColor(contenido?.archivo)"
                  text-color="white"
                  class="doc-avatar"
                >
                  <q-icon :name="getDocIcon(contenido?.archivo)" size="32px" />
                </q-avatar>
              </div>
              <div class="col">
                <div class="doc-download-title">
                  {{ contenido?.titulo || "Documento" }}
                </div>
                <div class="doc-download-subtitle">
                  Archivo disponible para descargar
                </div>
                <q-btn
                  :href="contenido?.archivo"
                  target="_blank"
                  class="btn-download"
                  icon="download"
                  label="Descargar documento"
                />
              </div>
            </div>
          </q-card>
        </div>

        <!-- ⚠️ Otros tipos no soportados -->
        <div v-else>
          <q-banner rounded class="banner-no-soportado">
            Tipo de contenido no soportado en esta vista.
          </q-banner>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { useRoute } from "vue-router";
import { api } from "boot/axios";
import { useQuasar } from "quasar";
import { useAuthStore } from "src/stores/auth";

const route = useRoute();
const $q = useQuasar();
const auth = useAuthStore();

const contenido = ref(null);
const loading = ref(false);
const zoomImg = ref(false);

// 🔑 Roles
const isProfesor = computed(() => {
  return auth.role === "profesor" || route.name?.startsWith("profesor-");
});
const isAdmin = computed(() => {
  return auth.role === "admin" || route.name?.startsWith("admin-");
});

// 📂 Cargar contenido
async function loadContenido() {
  loading.value = true;
  try {
    const { idcurso, idunidad, idclase, idcontenido } = route.params;

    // ✅ Mismo endpoint para todos (admin, profesor, estudiante)
    const { data } = await api.get(
      `/cursos/${idcurso}/unidades/${idunidad}/clases/${idclase}/contenidos/${idcontenido}`
    );

    contenido.value = data;
  } catch (err) {
    console.error("❌ Error cargando contenido:", err);
    $q.notify({ type: "negative", message: "Error cargando contenido" });
  } finally {
    loading.value = false;
  }
}

/** Detectar si es Word, Excel o PowerPoint */
function isOfficeDoc(url = "") {
  const lower = url.toLowerCase();
  return (
    lower.endsWith(".doc") ||
    lower.endsWith(".docx") ||
    lower.endsWith(".xls") ||
    lower.endsWith(".xlsx") ||
    lower.endsWith(".ppt") ||
    lower.endsWith(".pptx")
  );
}

/** Detectar si la URL es local */
function isLocalUrl(url = "") {
  return url.includes("localhost") || url.includes("127.0.0.1");
}

/** Iconos y colores */
function getDocIcon(url = "") {
  const lower = url.toLowerCase();
  if (lower.endsWith(".doc") || lower.endsWith(".docx")) return "description";
  if (lower.endsWith(".xls") || lower.endsWith(".xlsx")) return "grid_on";
  if (lower.endsWith(".ppt") || lower.endsWith(".pptx")) return "slideshow";
  return "insert_drive_file";
}

function getDocColor(url = "") {
  const lower = url.toLowerCase();
  if (lower.endsWith(".doc") || lower.endsWith(".docx")) return "blue-8";
  if (lower.endsWith(".xls") || lower.endsWith(".xlsx")) return "green-8";
  if (lower.endsWith(".ppt") || lower.endsWith(".pptx")) return "red-8";
  return "grey-6";
}

onMounted(() => {
  loadContenido();
});
</script>

<style lang="scss" scoped>
@use "sass:color";

$primary: #b83a2d;
$accent: #ff6b6b;
$secondary: #ecf0f1;
$neutral: #7f8c8d;
$bg-dark: #111836;
$bg-card: #19193b;
$warning: #f39c12;

.contenido-docs-page {
  min-height: 100vh;
  background: $bg-dark;
  position: relative;
  overflow-x: hidden;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;

  /* ✨ lucesitas */
  &::before {
    content: "";
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 1;
    background-image: radial-gradient(
        circle,
        rgba(255, 255, 255, 0.4) 0,
        transparent 2px
      ),
      radial-gradient(circle, rgba(255, 107, 107, 0.45) 0, transparent 2px),
      radial-gradient(circle, rgba(140, 198, 255, 0.4) 0, transparent 2px);
    background-size: 120px 120px, 180px 180px, 200px 200px;
    background-position: 0 0, 60px 100px, -40px 60px;
    opacity: 0.75;
    animation: twinkleMove 18s linear infinite alternate;
  }
}

.contenido-docs-inner {
  position: relative;
  z-index: 3;
  max-width: 1200px;
  margin: 0 auto;
}

/* bubbles */
.bubble-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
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

/* lucesitas */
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

/* ondas */
.wave-bg {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 200px;
  background: linear-gradient(180deg, transparent, rgba(255, 107, 107, 0.05));
  z-index: 0;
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

/* Banner modo profesor */
.banner-rol {
  text-align: center;
  padding: 0.45rem 0.9rem;
  border-radius: 999px;
  font-size: 0.9rem;
  border: 1px solid rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(14px);
  max-width: 800px;
  margin: 0 auto;
}

.banner-rol-profesor {
  background: rgba(76, 175, 80, 0.1);
  color: #a5d6a7;
}

/* Panel principal */
.panel-docs {
  background: rgba(25, 25, 59, 0.94);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(22px);
  color: $secondary;
}

/* Header */
.doc-header {
  margin-bottom: 0.75rem;
}

.doc-title {
  font-size: 1.5rem;
  font-weight: 600;
  background: linear-gradient(135deg, $secondary, $accent);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.doc-description {
  margin-top: 0.25rem;
  font-size: 0.95rem;
  color: color.adjust($secondary, $lightness: -12%);
}

/* Imagen */
.doc-image {
  max-width: 100%;
  border-radius: 14px;
  cursor: zoom-in;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
}

/* Zoom */
.doc-zoom-card {
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.doc-zoom-img {
  max-width: 100%;
  max-height: 100vh;
}

.btn-close-zoom {
  position: absolute;
  top: 0;
  right: 0;
  margin: 1rem;
  background: rgba(0, 0, 0, 0.5) !important;
}

/* Documento card */
.doc-card {
  background: rgba(9, 14, 40, 0.95);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 20px 42px rgba(0, 0, 0, 0.5);
}

.doc-card-title {
  font-size: 1.1rem;
  font-weight: 500;
  margin-bottom: 0.6rem;
  color: $secondary;
}

/* Iframes */
.doc-frame-wrapper {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.55);
}

.doc-frame {
  border: none;
  border-radius: 12px;
  background: #000;
}

/* Download */
.doc-avatar {
  box-shadow: 0 10px 22px rgba(0, 0, 0, 0.4);
}

.doc-download-title {
  font-size: 1rem;
  font-weight: 600;
  color: $secondary;
}

.doc-download-subtitle {
  font-size: 0.85rem;
  color: $neutral;
}

.btn-download {
  margin-top: 0.6rem;
  padding: 0.7rem 1.4rem !important;
  border-radius: 12px !important;
  background: linear-gradient(135deg, $primary, $accent) !important;
  color: white !important;
  text-transform: none !important;
  font-weight: 600 !important;
  box-shadow: 0 14px 32px rgba(184, 58, 45, 0.5);

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 18px 40px rgba(184, 58, 45, 0.7);
  }
}

/* Banner tipo no soportado */
.banner-no-soportado {
  background: rgba(255, 183, 77, 0.15);
  border: 1px solid rgba(255, 183, 77, 0.4);
  color: #ffe0b2;
}

/* responsive */
@media (max-width: 768px) {
  .panel-docs {
    padding: 1.2rem !important;
  }
}

@media (max-width: 480px) {
  .contenido-docs-inner {
    padding: 0.75rem;
  }
}
</style>

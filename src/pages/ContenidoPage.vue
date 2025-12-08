<!-- src/pages/ContenidoPage.vue -->
<template>
  <q-page class="contenido-page">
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

    <div class="contenido-inner q-pa-md">
      <!-- 🔹 Banners de rol -->
      <div
        v-if="auth.isProfessor"
        class="banner-rol banner-rol-profesor q-mb-md"
      >
        Vista previa del contenido (Profesor)
      </div>
      <div v-else-if="auth.isAdmin" class="banner-rol banner-rol-admin q-mb-md">
        Vista del contenido (Administrador)
      </div>

      <!-- Loader -->
      <div v-if="loading" class="row justify-center q-mt-lg">
        <q-spinner-dots color="white" size="40px" />
      </div>

      <!-- 🔹 Contenido -->
      <div v-else class="row q-col-gutter-md q-mt-md contenido-main">
        <!-- 📺 Columna izquierda -->
        <div class="col-12 col-md-8">
          <div class="panel-video q-pa-md">
            <!-- Encabezado -->
            <div class="encabezado q-mb-sm q-pt-sm">
              <div class="clase-line">
                <span class="label">Clase:</span>
                <span class="clase-titulo">
                  {{ currentClase?.titulo || "Clase" }}
                </span>
              </div>
              <div class="video-line">
                <span class="label">Video:</span>
                <span class="video-titulo">
                  {{ contenido?.titulo || "Contenido" }}
                </span>
                <span class="sep">·</span>
                <q-icon name="schedule" size="18px" class="dur-icon" />
                <span class="video-duracion">
                  {{ formatDuration(contenido?.duracion) }}
                </span>
              </div>
            </div>

            <div class="descripcion-video q-mb-lg">
              {{ contenido?.descripcion }}
            </div>

            <!-- 🎥 Reproductor (componente) -->
            <div v-if="contenido?.tipo === 'video'" class="q-mb-lg">
              <VideoPlyr
                :src="contenido?.archivo"
                :poster="contenido?.miniatura_publica"
                :mimeType="contenido?.mime_type || 'video/mp4'"
                :startAt="progreso?.ultimo_segundo || 0"
                :baseURL="baseURL"
                :convertStorageToStream="true"
                :debug="false"
                @ready="onPlayerReady"
                @progress="onPlayerProgress"
                @pause="() => guardarProgreso(false)"
                @ended="onPlayerEnded"
                @error="onPlayerError"
              />
            </div>

            <!-- ⚠️ No es video -->
            <div v-else>
              <q-banner rounded class="banner-no-video">
                Este contenido no es un video. Usa la pestaña
                <b>Contenidos</b> para abrir imágenes o documentos.
              </q-banner>
            </div>

            <!-- 💬 Comentarios -->
            <div class="q-mt-xl">
              <div class="titulo-comentarios q-mb-md">Comentarios</div>

              <q-input
                ref="commentInputRef"
                v-model="nuevoComentario"
                placeholder="Escribe un comentario..."
                outlined
                dense
                autogrow
                class="q-mb-md comment-input"
                :disable="sendingComment"
                @keydown.enter.exact.prevent="publicarComentario"
              >
                <template #append>
                  <q-btn
                    flat
                    icon="send"
                    class="btn-enviar-comentario"
                    :loading="sendingComment"
                    @click="publicarComentario"
                  />
                </template>
              </q-input>

              <div v-if="comentarios.length">
                <div
                  v-for="comentario in comentarios"
                  :key="comentario.idcomentario"
                  class="q-mb-md"
                >
                  <div class="row items-start no-wrap q-mb-xs">
                    <q-avatar size="40px">
                      <img
                        :src="comentario.foto_url || defaultAvatar"
                        @error="(e) => (e.target.src = defaultAvatar)"
                        alt="foto usuario"
                      />
                    </q-avatar>
                    <div class="q-ml-sm col">
                      <div class="comment-header">
                        <span class="author-name">
                          {{ comentario.autor_nombre }}
                        </span>
                        <span class="comment-date">
                          {{ comentario.created_at }}
                        </span>
                      </div>
                      <div class="comment-text q-mt-xs">
                        {{ comentario.contenido }}
                      </div>
                      <div class="row items-center q-mt-xs">
                        <q-btn
                          flat
                          dense
                          size="sm"
                          class="btn-comment-action"
                          icon="reply"
                          label="Responder"
                          @click="abrirRespuesta(comentario)"
                        />
                        <q-btn
                          v-if="puedeEliminar(comentario)"
                          flat
                          dense
                          size="sm"
                          class="btn-comment-action btn-comment-delete q-ml-sm"
                          icon="delete"
                          label="Eliminar"
                          @click="eliminarComentario(comentario)"
                        />
                      </div>
                    </div>
                  </div>

                  <!-- Respuestas -->
                  <div
                    v-for="resp in comentario.respuestas"
                    :key="resp.idcomentario"
                    class="q-ml-xl q-mt-xs"
                  >
                    <div class="row items-start no-wrap">
                      <q-avatar size="32px">
                        <img
                          :src="resp.foto_url || defaultAvatar"
                          @error="(e) => (e.target.src = defaultAvatar)"
                          alt="foto respuesta"
                        />
                      </q-avatar>
                      <div class="q-ml-sm col">
                        <div class="comment-header">
                          <span class="author-name">
                            {{ resp.autor_nombre }}
                          </span>
                          <span class="comment-date">
                            {{ resp.created_at }}
                          </span>
                        </div>
                        <div class="comment-text q-mt-xs">
                          {{ resp.contenido }}
                        </div>
                        <q-btn
                          v-if="puedeEliminar(resp)"
                          flat
                          dense
                          size="sm"
                          class="btn-comment-action btn-comment-delete q-mt-xs"
                          icon="delete"
                          label="Eliminar"
                          @click="eliminarComentario(resp)"
                        />
                      </div>
                    </div>
                  </div>

                  <q-separator spaced color="grey-8" />
                </div>
              </div>

              <div v-else class="texto-sin-comentarios q-mt-md">
                Aún no hay comentarios. Sé el primero en opinar.
              </div>
            </div>
          </div>
        </div>

        <!-- 📋 Columna derecha -->
        <div class="col-12 col-md-4">
          <div class="panel-sidebar q-pa-md">
            <div class="tabs-row q-mb-md">
              <q-btn
                flat
                no-caps
                class="tab-btn q-mr-sm"
                :class="{ 'tab-btn--active': currentTab === 'videos' }"
                label="Videos"
                @click="currentTab = 'videos'"
              />
              <q-btn
                flat
                no-caps
                class="tab-btn"
                :class="{ 'tab-btn--active': currentTab === 'contenidos' }"
                label="Contenidos"
                @click="currentTab = 'contenidos'"
              />
            </div>

            <!-- Lista de VIDEOS -->
            <div v-if="currentTab === 'videos'">
              <q-list bordered class="sidebar-list">
                <q-item
                  v-for="v in videosFlat"
                  :key="v.idcontenido"
                  clickable
                  @click="goToContenido(v)"
                >
                  <q-item-section avatar>
                    <q-avatar square size="80px" class="video-thumb">
                      <img
                        :src="v.miniatura_publica || v.archivo"
                        alt="miniatura video"
                      />
                      <q-icon
                        name="play_circle"
                        size="28px"
                        class="play-icon"
                      />
                    </q-avatar>
                  </q-item-section>
                  <q-item-section>
                    <q-item-label class="sidebar-title">
                      <span class="text-weight-bold">Clase:</span>
                      {{ v.claseTitulo }}
                      <span class="q-mx-xs">·</span>
                      <span class="text-weight-bold">Video:</span>
                      {{ v.titulo || "Sin título" }}
                      <span class="q-mx-xs">·</span>
                      <q-icon name="schedule" size="16px" class="dur-icon" />
                      <span>{{ formatDuration(v.duracion) }}</span>
                    </q-item-label>
                    <q-item-label
                      v-if="v.descripcion"
                      caption
                      class="sidebar-caption"
                    >
                      {{ v.descripcion }}
                    </q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>
            </div>

            <!-- Lista de CONTENIDOS (docs/imágenes) -->
            <div v-else-if="currentTab === 'contenidos'">
              <q-list bordered class="sidebar-list">
                <q-item
                  v-for="c in contenidosNoVideo"
                  :key="c.idcontenido"
                  clickable
                  @click="goToContenido(c)"
                >
                  <q-item-section avatar>
                    <q-avatar
                      v-if="isImage(c)"
                      square
                      size="80px"
                      class="video-thumb"
                    >
                      <img
                        :src="c.miniatura_publica || c.archivo"
                        alt="miniatura"
                      />
                    </q-avatar>
                    <q-avatar v-else square size="80px" class="doc-avatar">
                      <q-icon :name="getDocIcon(c.archivo)" size="md" />
                    </q-avatar>
                  </q-item-section>

                  <q-item-section>
                    <q-item-label class="sidebar-title">
                      {{ c.titulo }}
                    </q-item-label>
                    <q-item-label caption class="sidebar-caption">
                      {{ (c.tipo || "documento").toUpperCase() }}
                    </q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>
            </div>
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
/* 👇 script igual que el tuyo */
import { ref, onMounted, nextTick, watch, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { api } from "boot/axios";
import { useQuasar } from "quasar";
import { useAuthStore } from "src/stores/auth";
import VideoPlyr from "src/components/VideoPlyr.vue";

const route = useRoute();
const router = useRouter();
const $q = useQuasar();
const auth = useAuthStore();
const baseURL = window.location.origin;

const COMPLETE_THRESHOLD = 60;

/* ---------- Estado ---------- */
const contenido = ref(null);
const clases = ref([]);
const videosFlat = ref([]);
const contenidosNoVideo = ref([]);
const loading = ref(false);
const currentTab = ref("videos");

/* Comentarios */
const comentarios = ref([]);
const nuevoComentario = ref("");
const comentarioPadre = ref(null);
const sendingComment = ref(false);
const commentInputRef = ref(null);

/* Progreso local (interno) */
const progreso = ref({
  ultimo_segundo: 0,
  porcentaje: 0,
  completado: false,
});

/* Utils */
const defaultAvatar =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128'>
    <rect width='100%' height='100%' fill='#ECEFF1'/>
    <circle cx='64' cy='48' r='24' fill='#90A4AE'/>
    <rect x='20' y='80' width='88' height='32' rx='16' fill='#B0BEC5'/>
  </svg>`);

const currentClase = computed(() =>
  clases.value.find((x) => String(x.idclase) === String(route.params.idclase))
);

function formatDuration(sec) {
  const s = Number(sec || 0);
  if (!s) return "—";

  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = Math.floor(s % 60);

  const mm = String(m).padStart(2, "0");
  const sss = String(ss).padStart(2, "0");

  if (s < 60) {
    return `${ss}s`;
  }
  if (s < 3600) {
    return `${m}:${sss}`;
  }

  return `${h}:${mm}:${sss}`;
}

function getDocIcon(url = "") {
  const l = (url || "").toLowerCase();
  if (l.endsWith(".pdf")) return "picture_as_pdf";
  if (l.endsWith(".doc") || l.endsWith(".docx")) return "description";
  if (l.endsWith(".xls") || l.endsWith(".xlsx")) return "grid_on";
  if (l.endsWith(".ppt") || l.endsWith(".pptx")) return "slideshow";
  return "insert_drive_file";
}

function isImage(c) {
  const mt = (c?.mime_type || "").toLowerCase();
  const u = (c?.archivo || "").toLowerCase();
  return mt.startsWith("image/") || /\.(png|jpe?g|gif|webp|bmp|svg)$/.test(u);
}

/* ========== Carga ========== */
async function loadContenido() {
  loading.value = true;
  try {
    const { idcurso, idunidad, idclase, idcontenido } = route.params;

    const { data } = await api.get(
      `/cursos/${idcurso}/unidades/${idunidad}/clases/${idclase}/contenidos/${idcontenido}`
    );
    contenido.value = data;

    if (contenido.value?.tipo === "video") {
      await cargarProgreso();
    } else {
      progreso.value = {
        ultimo_segundo: 0,
        porcentaje: 0,
        completado: false,
      };
    }

    const { data: dataClases } = await api.get(
      `/cursos/${idcurso}/unidades/${idunidad}/clases`
    );
    clases.value = dataClases;

    const grupos = await Promise.all(
      clases.value.map(async (cl) => {
        const { data: conts } = await api.get(
          `/cursos/${idcurso}/unidades/${idunidad}/clases/${cl.idclase}/contenidos`
        );
        return conts
          .filter((x) => x.tipo === "video")
          .sort((a, b) => (a.orden || 0) - (b.orden || 0))
          .map((x) => ({
            ...x,
            claseTitulo: cl.titulo,
            idclase: cl.idclase,
          }));
      })
    );
    videosFlat.value = grupos.flat();

    const { data: contActual } = await api.get(
      `/cursos/${idcurso}/unidades/${idunidad}/clases/${idclase}/contenidos`
    );
    contenidosNoVideo.value = contActual
      .filter((x) => x.tipo !== "video")
      .sort((a, b) => (a.orden || 0) - (b.orden || 0));

    await cargarComentarios();
  } catch (err) {
    console.error("❌ Error cargando contenido:", err);
  } finally {
    loading.value = false;
  }
}

/* ========== Progreso (API) ========== */
async function cargarProgreso() {
  try {
    const { idcontenido } = route.params;
    const res = await api.get(`/vistas/${idcontenido}`);
    if (res.data?.ok && res.data.data) {
      progreso.value = res.data.data;
    } else {
      progreso.value = {
        ultimo_segundo: 0,
        porcentaje: 0,
        completado: false,
      };
    }
  } catch {
    progreso.value = {
      ultimo_segundo: 0,
      porcentaje: 0,
      completado: false,
    };
  }
}

async function guardarProgreso() {
  if (!contenido.value || contenido.value?.tipo !== "video") return;

  const durationFallback = Math.max(1, Number(contenido.value?.duracion || 0));
  const payload = {
    idclase: route.params.idclase,
    idcontenido: contenido.value.idcontenido,
    segundo_actual: Math.max(
      0,
      Math.min(progreso.value.ultimo_segundo || 0, durationFallback)
    ),
    duracion: durationFallback,
  };

  try {
    await api.patch("/vistas", payload);
  } catch (e) {
    const status = e?.response?.status || "ERR";
    if (status !== 401) {
      $q.notify({
        type: "negative",
        message: "No se pudo guardar el progreso",
      });
    }
  }
}

/* ========== Eventos del reproductor ========== */
function onPlayerReady({ duration }) {
  if (!Number(contenido.value?.duracion) && Number.isFinite(duration)) {
    contenido.value.duracion = Math.round(duration);
  }
}

function onPlayerProgress({ current, percent }) {
  if (Number.isFinite(current)) {
    progreso.value.ultimo_segundo = Math.floor(current);
  }
  if (Number.isFinite(percent)) {
    progreso.value.porcentaje = percent;
  }
}

async function onPlayerEnded() {
  await guardarProgreso(true);
}

function onPlayerError(err) {
  console.error("🎬 Error player:", err);
  $q.notify({ type: "negative", message: "Error al reproducir el video" });
}

/* ========== Comentarios ========== */
async function cargarComentarios() {
  const { idclase } = route.params;
  try {
    const res = await api.get(`/clases/${idclase}/comentarios`);
    comentarios.value = res.data?.data || [];
  } catch {
    comentarios.value = [];
  }
}

function puedeEliminar(c) {
  return (
    c.idusuario === auth.user?.idusuario || auth.isProfessor || auth.isAdmin
  );
}

async function publicarComentario() {
  if (sendingComment.value) return;
  const texto = (nuevoComentario.value || "").trim();
  if (!texto) {
    return $q.notify({
      type: "warning",
      message: "Escribe un comentario primero.",
    });
  }

  sendingComment.value = true;
  try {
    const { idclase } = route.params;
    await api.post(`/clases/${idclase}/comentarios`, {
      contenido: texto,
      idpadre: comentarioPadre.value
        ? comentarioPadre.value.idcomentario
        : null,
    });
    nuevoComentario.value = "";
    comentarioPadre.value = null;
    await cargarComentarios();
    $q.notify({ type: "positive", message: "Comentario publicado" });
  } catch {
    $q.notify({
      type: "negative",
      message: "No se pudo publicar el comentario",
    });
  } finally {
    sendingComment.value = false;
  }
}

async function eliminarComentario(c) {
  try {
    await api.delete(`/clases/comentarios/${c.idcomentario}`);
    $q.notify({ type: "positive", message: "Comentario eliminado" });
    await cargarComentarios();
  } catch {
    $q.notify({ type: "negative", message: "No se pudo eliminar" });
  }
}

function abrirRespuesta(c) {
  comentarioPadre.value = c;
  nuevoComentario.value = `@${c.autor_nombre} `;
  nextTick(() => {
    commentInputRef.value?.focus?.();
    const el = commentInputRef.value?.$el?.querySelector("textarea, input");
    if (el?.setSelectionRange) {
      const len = nuevoComentario.value.length;
      el.setSelectionRange(len, len);
    }
  });
}

/* ========== Navegación ========== */
function goToContenido(item) {
  const { idcurso, idunidad } = route.params;

  if (item.tipo === "video") {
    router.push({
      name: "contenido-detalle",
      params: {
        idcurso,
        idunidad,
        idclase: item.idclase ?? route.params.idclase,
        idcontenido: item.idcontenido,
      },
    });
  } else {
    router.push({
      name: "contenido-docs",
      params: {
        idcurso,
        idunidad,
        idclase: item.idclase ?? route.params.idclase,
        idcontenido: item.idcontenido,
      },
    });
  }
}

watch(
  () => [route.params.idclase, route.params.idcontenido],
  async ([nClase, nContenido], [aClase, aContenido]) => {
    if (nClase !== aClase || nContenido !== aContenido) {
      await loadContenido();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }
);

onMounted(async () => {
  await loadContenido();
});
</script>

<style lang="scss" scoped>
@use "sass:color";

/* Paleta compartida */
$primary: #b83a2d;
$accent: #ff6b6b;
$secondary: #ecf0f1;
$neutral: #7f8c8d;
$bg-dark: #111836;
$bg-card: #19193b;
$warning: #f39c12;

.contenido-page {
  min-height: 100vh;
  background: $bg-dark;
  position: relative;
  overflow-x: hidden;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

/* capa de lucesitas */
.contenido-page::before {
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

.contenido-inner {
  position: relative;
  z-index: 3;
  max-width: 1400px;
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

/* Banners de rol */
.banner-rol {
  max-width: 1200px;
  margin: 0 auto;
  text-align: center;
  padding: 0.45rem 0.9rem;
  border-radius: 999px;
  font-size: 0.9rem;
  border: 1px solid rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(14px);
}

.banner-rol-profesor {
  background: rgba(76, 175, 80, 0.1);
  color: #a5d6a7;
}

.banner-rol-admin {
  background: rgba(33, 150, 243, 0.12);
  color: #bbdefb;
}

/* Panels */
.panel-video,
.panel-sidebar {
  background: rgba(25, 25, 59, 0.92);
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 20px 45px rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(20px);
  color: $secondary;
}

/* Encabezado */
.encabezado {
  margin-bottom: 0.3rem;
  padding-top: 0.6rem;
}

.encabezado .label {
  font-weight: 700;
  margin-right: 0.35rem;
  color: $neutral;
}

.encabezado .clase-line {
  font-size: 1.3rem;
  line-height: 1.2;
  margin-bottom: 0.15rem;
}

.encabezado .clase-titulo {
  color: $secondary;
  font-weight: 800;
  letter-spacing: 0.2px;
}

.encabezado .video-line {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.encabezado .video-titulo {
  color: $accent;
  font-weight: 600;
}

.encabezado .sep {
  color: #b0bec5;
}

.dur-icon,
.encabezado .video-duracion {
  color: #80cbc4;
}

.encabezado .video-duracion {
  font-weight: 600;
}

.descripcion-video {
  color: color.adjust($secondary, $lightness: -8%);
}

/* Banner no video */
.banner-no-video {
  background: rgba(255, 183, 77, 0.12);
  border: 1px solid rgba(255, 183, 77, 0.4);
  color: #ffe0b2;
}

/* Comentarios */
.titulo-comentarios {
  color: $secondary;
  font-size: 1.2rem;
  font-weight: 500;
}

/* input comentarios */
:deep(.comment-input) {
  .q-field__control {
    background: rgba(255, 255, 255, 0.06) !important;
    border-radius: 12px !important;
    border: 1px solid rgba(255, 255, 255, 0.2) !important;
    backdrop-filter: blur(10px);
  }

  .q-field__native {
    color: $secondary !important;
  }
}

.btn-enviar-comentario {
  color: $accent !important;

  &:hover {
    background: rgba(255, 107, 107, 0.12) !important;
  }
}

.comment-header {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.author-name {
  font-weight: 700;
  color: $secondary !important;
}

.comment-date {
  font-size: 0.85rem;
  color: $neutral;
}

.comment-text {
  color: color.adjust($secondary, $lightness: 5%);
}

.q-avatar img {
  object-fit: cover;
}

.btn-comment-action {
  color: $secondary !important;
  font-size: 0.8rem !important;

  &:hover {
    background: rgba(255, 255, 255, 0.07) !important;
  }
}

.btn-comment-delete {
  color: #ff8a80 !important;

  &:hover {
    background: rgba(239, 83, 80, 0.18) !important;
  }
}

.texto-sin-comentarios {
  text-align: center;
  color: $neutral;
}

/* Tabs sidebar */
.tabs-row {
  display: flex;
  gap: 0.6rem;
}

:deep(.tab-btn) {
  flex: 1;
  border-radius: 999px !important;
  background: rgba(255, 255, 255, 0.05) !important;
  border: 1px solid rgba(255, 255, 255, 0.18) !important;
  color: $secondary !important;
  font-size: 0.9rem !important;
  font-weight: 500 !important;
  text-transform: none !important;
  transition: all 0.25s ease;
}

:deep(.tab-btn--active) {
  background: linear-gradient(135deg, $primary, $accent) !important;
  border-color: transparent !important;
  color: white !important;
  box-shadow: 0 10px 25px rgba(184, 58, 45, 0.4);
}

/* Listas sidebar */
.sidebar-list {
  border-radius: 14px;
  background: rgba(13, 19, 51, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.video-thumb {
  position: relative;
  border-radius: 10px;
  overflow: hidden;
}

.video-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.play-icon {
  position: absolute;
  inset: 0;
  margin: auto;
  color: white;
  text-shadow: 0 0 6px rgba(0, 0, 0, 0.7);
}

.doc-avatar {
  background: rgba(25, 118, 210, 0.2);
  color: #bbdefb;
}

.sidebar-title {
  color: $secondary;
  font-size: 0.95rem;
}

.sidebar-caption {
  color: $neutral;
  font-size: 0.82rem;
}

/* responsive */
@media (max-width: 768px) {
  .panel-video,
  .panel-sidebar {
    margin-bottom: 0.75rem;
  }
}

@media (max-width: 480px) {
  .contenido-inner {
    padding: 0.75rem;
  }
}
</style>

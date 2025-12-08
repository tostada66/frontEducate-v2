<template>
  <q-page class="juego-inicio-page q-pa-none">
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

    <!-- 🎓 ENCABEZADO DE LA UNIDAD -->
    <div class="curso-header">
      <img
        :src="unidadImagen"
        alt="Imagen de la unidad"
        class="curso-header-img"
      />
      <div class="curso-header-overlay">
        <div class="curso-header-content">
          <div class="text-h4 text-weight-bold text-white q-mb-sm">
            {{ cursoJuego?.unidad?.titulo || "Unidad sin nombre" }}
          </div>

          <div class="text-body1 text-grey-3 q-mb-xs">
            <b>Curso:</b>
            {{ cursoJuego?.unidad?.curso?.nombre || "Curso desconocido" }}
            &nbsp;|&nbsp;
            <b>Nivel:</b>
            {{ cursoJuego?.unidad?.curso?.nivel || "General" }}
          </div>

          <div class="text-body2 text-grey-4">
            <b>Descripción:</b>
            {{ cursoJuego?.unidad?.descripcion || "Sin descripción" }}
          </div>
        </div>

        <q-btn
          color="blue"
          glossy
          icon="arrow_back"
          label="Volver a la unidad"
          class="boton-volver"
          @click="volverUnidad"
        />
      </div>
    </div>

    <!-- 💜 PORTADA DEL JUEGO -->
    <div class="juego-section">
      <div class="juego-card column items-center justify-center">
        <!-- 🖼️ Imagen del juego -->
        <q-img
          :src="juegoImagen"
          ratio="16/9"
          spinner-color="deep-purple"
          class="juego-portada"
        >
          <template #error>
            <div class="absolute-full flex flex-center bg-grey-7 text-white">
              Sin imagen del juego
            </div>
          </template>
        </q-img>

        <!-- 🎮 Info -->
        <div class="juego-info text-center">
          <div class="text-h5 text-bold text-white q-mb-sm text-glow">
            🎮
            {{ cursoJuego?.nombre_tema || juego?.nombre || "Juego sin título" }}
          </div>

          <div class="text-subtitle1 text-grey-3 q-mb-lg">
            {{ juego?.descripcion || "Sin descripción disponible." }}
          </div>

          <!-- ▶️ Botón -->
          <q-btn
            color="deep-purple-6"
            glossy
            icon="play_arrow"
            label="Comenzar juego"
            size="lg"
            rounded
            class="btn-jugar"
            :disable="!cursoJuego?.activo"
            @click="goToPlay"
          />

          <div v-if="!cursoJuego?.activo" class="text-negative q-mt-md">
            Este juego aún no está activo.
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { api } from "boot/axios";

const $q = useQuasar();
const route = useRoute();
const router = useRouter();

const cursoJuego = ref(null);
const juego = ref(null);
const unidadImagen = ref("/images/unidad-placeholder.jpg");
const juegoImagen = ref("/images/juego-placeholder.jpg");

async function loadJuego() {
  try {
    const { idcursojuego } = route.params;
    const { data } = await api.get(`/curso-juego/${idcursojuego}`);
    cursoJuego.value = data.data;
    juego.value = cursoJuego.value.juego;

    // 🖼️ Imagen de la unidad
    unidadImagen.value =
      cursoJuego.value?.unidad?.imagen_url ||
      (cursoJuego.value?.unidad?.imagen
        ? `http://127.0.0.1:8000/storage/${cursoJuego.value.unidad.imagen}`
        : "/images/unidad-placeholder.jpg");

    // 🖼️ Imagen del juego
    juegoImagen.value =
      juego.value?.imagen_url ||
      (cursoJuego.value?.imagen
        ? `http://127.0.0.1:8000/storage/${cursoJuego.value.imagen}`
        : "/images/juego-placeholder.jpg");
  } catch (err) {
    console.error("Error al cargar juego:", err);
    $q.notify({ type: "negative", message: "Error al cargar el juego." });
  }
}

// 🔀 Resolver tipo de juego
function resolveJuegoType() {
  const raw =
    juego.value?.slug ||
    juego.value?.nombre ||
    cursoJuego.value?.juego?.nombre ||
    cursoJuego.value?.nombre_tema ||
    "";
  const tipo = raw
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  // ⌨️ Mecanografía
  if (tipo.includes("mecanografia")) return "mecanografia";

  // 🃏 Memoria (cartas)
  if (tipo.includes("memoria") || tipo.includes("cartas")) return "memoria";

  // ♻️ Reciclaje / Clasifica operaciones
  if (
    tipo.includes("reciclaje") ||
    tipo.includes("clasifica") ||
    tipo.includes("operac") // "operaciones"
  ) {
    return "reciclaje";
  }

  return null;
}

// ▶️ Iniciar juego
function goToPlay() {
  const tipo = resolveJuegoType();
  const idcursojuego = cursoJuego.value?.idcursojuego;

  if (!idcursojuego) {
    $q.notify({ type: "negative", message: "Juego inválido." });
    return;
  }

  if (tipo === "mecanografia") {
    router.push({ name: "juego-mecanografia-play", params: { idcursojuego } });
    return;
  }

  if (tipo === "memoria") {
    router.push({ name: "juego-memoria-play", params: { idcursojuego } });
    return;
  }

  if (tipo === "reciclaje") {
    router.push({ name: "juego-reciclaje-play", params: { idcursojuego } });
    return;
  }

  $q.notify({
    type: "warning",
    message:
      "Este tipo de juego aún no tiene una ruta de reproducción configurada.",
  });
}

// 🔙 Volver a la unidad
function volverUnidad() {
  router.push({
    name: "unidad-detalle",
    params: {
      idcurso: cursoJuego.value?.unidad?.curso?.idcurso,
      idunidad: cursoJuego.value?.unidad?.idunidad,
    },
  });
}

onMounted(() => loadJuego());
</script>

<style lang="scss" scoped>
// 🎨 Paleta compartida
$primary: #b83a2d;
$accent: #ff6b6b;
$secondary: #ecf0f1;
$bg-dark: #111836;
$bg-card: #19193b;

/* 🌌 Fondo general con animación */
.juego-inicio-page {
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

/* 🎓 Encabezado de la unidad */
.curso-header {
  position: relative;
  height: 260px;
  overflow: hidden;
  border-bottom: 3px solid rgba(162, 0, 220, 0.4);
  z-index: 2;
}
.curso-header-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(0.75);
}
.curso-header-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 30px 40px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
}
.curso-header-content {
  color: #fff;
  margin-bottom: 10px;
}
.boton-volver {
  align-self: flex-start;
  margin-top: 10px;
  font-weight: 600;
  border-radius: 999px;
  background: linear-gradient(90deg, #00cc66, #32ff7e) !important;
  color: #fff !important;
  box-shadow: 0 0 8px rgba(57, 255, 20, 0.4);
}

/* 💜 Portada del juego */
.juego-section {
  padding: 80px 20px 70px;
  display: flex;
  justify-content: center;
  position: relative;
  z-index: 2;
}
.juego-card {
  max-width: 850px;
  width: 100%;
  border-radius: 30px;
  background: radial-gradient(circle at 10% 0%, #26284e, $bg-card 60%);
  box-shadow: 0 25px 55px rgba(0, 0, 0, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.14);
  overflow: hidden;
  text-align: center;
  color: white;
  padding-bottom: 40px;
}
.juego-portada {
  width: 100%;
  height: 260px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.25);
  border-top-left-radius: 30px;
  border-top-right-radius: 30px;
  object-fit: cover;
}
.juego-info {
  padding: 40px 20px 0;
}
.text-glow {
  color: #e3c2ff;
  text-shadow: 0 0 10px #b86cff, 0 0 25px #a200dc;
}
.btn-jugar {
  font-weight: 700;
  background: linear-gradient(135deg, $primary, $accent) !important;
  box-shadow: 0 0 20px rgba(184, 58, 45, 0.6);
  border-radius: 999px;
  transition: all 0.25s ease;
}
.btn-jugar:hover {
  transform: translateY(-1px);
  box-shadow: 0 0 26px rgba(184, 58, 45, 0.85);
}

/* ---------- Responsive ---------- */
@media (max-width: 768px) {
  .curso-header {
    height: 220px;
  }
  .curso-header-overlay {
    padding: 20px 16px;
  }
  .juego-card {
    border-radius: 22px;
  }
  .juego-portada {
    border-top-left-radius: 22px;
    border-top-right-radius: 22px;
  }
}
</style>

<template>
  <q-page class="solicitudes-profesores-page q-pa-md">
    <!-- 🔮 Fondo animado -->
    <div class="bubble-bg">
      <div class="bubble bubble-1"></div>
      <div class="bubble bubble-2"></div>
      <div class="bubble bubble-3"></div>
      <div class="bubble bubble-4"></div>
    </div>

    <div class="wave-bg">
      <div class="wave"></div>
    </div>

    <!-- 🌌 Contenido principal -->
    <div class="page-inner">
      <!-- 🌈 Título -->
      <div class="text-h4 text-bold text-center q-mb-sm titulo-luminoso">
        👨‍🏫 Solicitudes de Profesores
      </div>
      <div class="text-center text-grey-4 q-mb-lg">
        Revisa y gestiona las solicitudes de nuevos docentes para la plataforma.
      </div>

      <div class="relative-position">
        <!-- ⏳ Loading -->
        <q-inner-loading :showing="loading">
          <q-spinner size="40px" color="purple-4" />
        </q-inner-loading>

        <!-- 🚫 Sin solicitudes -->
        <div
          v-if="profesores.length === 0 && !loading"
          class="text-grey-5 text-center q-mt-xl"
        >
          <q-icon name="inbox" size="56px" class="q-mb-sm" />
          <div>No hay solicitudes pendientes por el momento.</div>
        </div>

        <!-- 📋 Listado -->
        <div v-else class="column q-gutter-md q-mt-sm">
          <q-card
            v-for="profe in profesores"
            :key="profe.idprofesor"
            class="solicitud-card shadow-4"
          >
            <q-card-section>
              <div class="row items-center no-wrap q-col-gutter-md">
                <!-- Foto -->
                <div class="col-auto">
                  <q-avatar size="72px" class="avatar-borde">
                    <img
                      :src="
                        profe.usuario?.foto_url ||
                        profe.foto_url ||
                        'https://via.placeholder.com/100x100'
                      "
                      alt="foto"
                    />
                  </q-avatar>
                </div>

                <!-- Datos -->
                <div class="col">
                  <div class="text-subtitle1 text-bold text-white">
                    {{ profe.usuario?.nombres || profe.nombres }}
                    {{ profe.usuario?.apellidos || profe.apellidos }}
                  </div>

                  <div class="text-caption text-grey-4 q-mt-xs">
                    {{ profe.especialidad || "Sin especialidad registrada" }}
                  </div>
                  <div class="text-caption text-grey-5">
                    {{ profe.empresa || "Sin institución" }}
                  </div>

                  <div class="q-mt-sm row items-center q-gutter-sm">
                    <q-chip
                      dense
                      outline
                      :color="estadoColor(profe.estado_aprobacion)"
                      text-color="white"
                    >
                      Estado:
                      {{ formatEstado(profe.estado_aprobacion) }}
                    </q-chip>
                  </div>
                </div>

                <!-- Botón a la derecha -->
                <div class="col-auto">
                  <q-btn
                    color="deep-purple-5"
                    glossy
                    icon="visibility"
                    label="Ver detalle"
                    class="q-px-md text-bold"
                    @click="verDetalle(profe)"
                  />
                </div>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { api } from "boot/axios";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";

const profesores = ref([]);
const loading = ref(false);
const $q = useQuasar();
const router = useRouter();

async function loadSolicitudes() {
  loading.value = true;
  try {
    const { data } = await api.get("/admin/profesores/solicitudes");
    profesores.value = Array.isArray(data) ? data : data?.data || [];
  } catch (err) {
    console.error(err);
    $q.notify({ type: "negative", message: "Error cargando solicitudes" });
  } finally {
    loading.value = false;
  }
}

function verDetalle(profe) {
  router.push({
    name: "admin-profesor-detalle",
    params: { idprofesor: profe.idprofesor },
  });
}

// 🎨 Color según estado
function estadoColor(estado) {
  const e = (estado || "pendiente").toString().toLowerCase();
  if (e.includes("aprob")) return "green-5";
  if (e.includes("rechaz")) return "red-5";
  return "amber-6"; // pendiente u otros
}

// 🔠 Formatear texto de estado
function formatEstado(estado) {
  const txt = (estado || "pendiente").toString();
  return txt.toUpperCase();
}

onMounted(() => {
  loadSolicitudes();
});
</script>

<style lang="scss" scoped>
// 🎨 Paleta
$primary: #b83a2d;
$accent: #ff6b6b;
$bg-dark: #111836;
$bg-card: #19193b;

/* 🌌 Fondo general */
.solicitudes-profesores-page {
  min-height: 100vh;
  background: radial-gradient(circle at 15% 0%, #222b55, $bg-dark 70%);
  color: #fff;
  position: relative;
  overflow: hidden;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

.page-inner {
  max-width: 1080px;
  margin: 0 auto;
  position: relative;
  z-index: 2;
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
  opacity: 0.22;
  animation: bubbleFloat 20s infinite ease-in-out;

  &.bubble-1 {
    width: 140px;
    height: 140px;
    background: radial-gradient(circle, $accent, $primary);
    left: 8%;
    top: 10%;
  }

  &.bubble-2 {
    width: 110px;
    height: 110px;
    background: radial-gradient(circle, #f39c12, $accent);
    right: 8%;
    top: 22%;
    animation-delay: 4s;
  }

  &.bubble-3 {
    width: 260px;
    height: 260px;
    background: radial-gradient(circle, $primary, $bg-card);
    right: 14%;
    bottom: -10%;
    animation-delay: 8s;
  }

  &.bubble-4 {
    width: 90px;
    height: 90px;
    background: radial-gradient(circle, $accent, transparent);
    left: 25%;
    bottom: 12%;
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
    opacity: 0.38;
  }
  50% {
    transform: translateY(0) scale(1);
    opacity: 0.48;
  }
  80% {
    opacity: 0.28;
  }
  100% {
    transform: translateY(-25vh) scale(1.08) rotate(360deg);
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

/* 🌈 Título */
.titulo-luminoso {
  background: linear-gradient(90deg, #d2a8ff, #a66cff, #00c6ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 25px rgba(140, 80, 255, 0.7);
}

/* 🧊 Card de solicitud */
.solicitud-card {
  background: rgba(25, 25, 59, 0.7);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(10px);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  cursor: pointer;
}
.solicitud-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 14px 38px rgba(0, 0, 0, 0.7);
}

.avatar-borde {
  border: 2px solid rgba(255, 255, 255, 0.4);
  box-shadow: 0 0 16px rgba(0, 0, 0, 0.6);
}

/* Responsive */
@media (max-width: 768px) {
  .solicitud-card {
    border-radius: 16px;
  }
}
</style>

<template>
  <q-page class="resultado-juego-page q-pa-none">
    <!-- 🌌 Fondo animado -->
    <div class="bubble-bg">
      <div class="bubble bubble-1" />
      <div class="bubble bubble-2" />
      <div class="bubble bubble-3" />
      <div class="bubble bubble-4" />
    </div>
    <div class="wave-bg">
      <div class="wave" />
    </div>

    <!-- 🧭 ENCABEZADO DE LA UNIDAD -->
    <div class="hero-encabezado">
      <img :src="unidadImagenSrc" alt="Imagen de la unidad" class="hero-img" />

      <div class="hero-overlay column justify-between">
        <div class="row justify-start q-pa-md">
          <q-btn
            color="blue"
            glossy
            icon="arrow_back"
            label="Volver a la unidad"
            class="boton-volver"
            @click="volverUnidad"
          />
        </div>

        <div
          class="hero-content column items-start justify-end q-px-lg q-pb-md"
        >
          <div class="unidad-info q-mb-md">
            <div class="unidad-titulo">
              {{
                intento?.curso_juego?.unidad?.titulo ||
                intento?.curso_juego?.unidad?.nombre ||
                "Unidad sin nombre"
              }}
            </div>

            <div class="unidad-curso">
              <span class="text-bold">Curso:</span>
              {{ intento?.curso_juego?.unidad?.curso?.nombre || "Sin curso" }}
              <span class="q-mx-sm text-bold">|</span>
              <span class="text-bold">Nivel:</span>
              {{
                intento?.curso_juego?.unidad?.curso?.nivel || "No especificado"
              }}
            </div>

            <div class="unidad-descripcion q-mt-xs">
              <span class="text-bold">Descripción:</span>
              {{
                intento?.curso_juego?.unidad?.descripcion || "Sin descripción"
              }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 📊 RESULTADOS -->
    <div class="resultados-container">
      <q-card class="resultado-card shadow-6 q-pa-xl">
        <div class="text-h5 text-morado text-bold q-mb-md">
          🏁 Resultado del juego — {{ tituloJuegoHeader }}
        </div>

        <q-separator color="grey-4" spaced />

        <div class="q-mt-md column items-center">
          <div
            class="text-h4 text-bold"
            :class="ganado ? 'text-positive' : 'text-negative'"
          >
            {{ ganado ? mensajeOk : mensajeNo }}
          </div>

          <div class="q-mt-md flex items-center q-gutter-md">
            <q-circular-progress
              :value="progresoPct"
              size="90px"
              :thickness="0.22"
              :color="colorPorcentaje"
              track-color="grey-8"
              show-value
              class="text-white"
            >
              {{ progresoPct }}%
            </q-circular-progress>

            <div class="text-grey-4">
              <template v-if="esMemoria">
                ({{ intento?.aciertos ?? 0 }} / {{ totalItems }}
                {{ etiquetaItems }})
              </template>
              <template v-else-if="esReciclaje">
                Umbral de éxito: <b>{{ UMBRAL_RECICLAJE }}%</b><br />
                ({{ intento?.aciertos ?? 0 }} / {{ totalItems }}
                {{ etiquetaItems }})
              </template>
              <template v-else>
                Aprobación mínima: <b>{{ UMBRAL_APROBACION }}%</b><br />
                ({{ intento?.aciertos ?? 0 }} / {{ totalItems }}
                {{ etiquetaItems }})
              </template>
            </div>
          </div>
        </div>

        <q-separator color="grey-4" spaced />

        <!-- 🔹 Stats pirámide -->
        <div class="stats-wrap q-mt-lg">
          <div class="row q-col-gutter-md justify-center q-mb-lg">
            <div class="col-12 col-sm-6 col-md-4">
              <div class="stat-box">
                <div class="stat-label text-green">
                  <q-icon name="check_circle" color="green-5" />
                  {{ etiquetaAciertos }}
                </div>
                <div class="stat-value">{{ aciertosN }}</div>
              </div>
            </div>

            <div class="col-12 col-sm-6 col-md-4">
              <div class="stat-box">
                <div class="stat-label text-red">
                  <q-icon name="cancel" color="red-5" />
                  Errores
                </div>
                <div class="stat-value">{{ erroresN }}</div>
              </div>
            </div>

            <div class="col-12 col-sm-6 col-md-4" v-if="esMemoria">
              <div class="stat-box">
                <div class="stat-label">
                  <q-icon name="bolt" color="purple-4" />
                  Precisión
                </div>
                <div class="stat-value">{{ precisionPct }}%</div>
              </div>
            </div>

            <div class="col-12 col-sm-6 col-md-4" v-else-if="esReciclaje">
              <div class="stat-box">
                <div class="stat-label">
                  <q-icon name="percent" color="purple-4" />
                  Eficiencia
                </div>
                <div class="stat-value">{{ eficienciaPct }}%</div>
              </div>
            </div>
          </div>

          <div class="row q-col-gutter-md justify-center">
            <template v-if="esMemoria">
              <div class="col-12 col-sm-6 col-md-4">
                <div class="stat-box">
                  <div class="stat-label">
                    <q-icon name="directions_run" color="purple-4" />
                    Movimientos
                  </div>
                  <div class="stat-value">{{ movimientosTxt }}</div>
                </div>
              </div>

              <div class="col-12 col-sm-6 col-md-4" v-if="rachaMax != null">
                <div class="stat-box">
                  <div class="stat-label">
                    <q-icon name="local_fire_department" color="orange-5" />
                    Racha máx.
                  </div>
                  <div class="stat-value">{{ rachaMax }}</div>
                </div>
              </div>
            </template>

            <template v-else-if="esReciclaje">
              <div class="col-12 col-sm-6 col-md-4">
                <div class="stat-box">
                  <div class="stat-label">
                    <q-icon name="speed" color="purple-4" />
                    Objetos/min
                  </div>
                  <div class="stat-value">{{ objetosPorMin }}</div>
                </div>
              </div>

              <div class="col-12 col-sm-6 col-md-4">
                <div class="stat-box">
                  <div class="stat-label">
                    <q-icon name="hourglass_bottom" color="purple-4" />
                    Tiempo restante
                  </div>
                  <div class="stat-value">{{ tiempoRestanteTxt }}</div>
                </div>
              </div>
            </template>
          </div>
        </div>

        <q-separator color="grey-4" spaced />

        <div class="q-mt-xl flex justify-center q-gutter-md">
          <q-btn
            color="deep-purple-6"
            glossy
            icon="replay"
            label="Reintentar juego"
            @click="reintentarJuego"
            rounded
          />
          <q-btn
            color="green-6"
            glossy
            icon="arrow_back"
            label="Volver a la unidad"
            @click="volverUnidad"
            rounded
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

const UMBRAL_APROBACION = 75;
const UMBRAL_RECICLAJE = 75;
const PLACEHOLDER = "/images/unidad-placeholder.jpg";

const intento = ref(null);

const BACKEND_ORIGIN = (() => {
  try {
    const u = new URL(api.defaults.baseURL || "");
    return `${u.protocol}//${u.host}`;
  } catch {
    return window.location.origin;
  }
})();

function normalizeImageUrl(u) {
  if (!u) return PLACEHOLDER;
  const s = String(u).trim();
  if (/^https?:\/\//i.test(s)) return s;
  return `${BACKEND_ORIGIN}/storage/${s.replace(/^\/?storage\/?/, "")}`;
}

async function loadResultado() {
  try {
    const { idintento } = route.params;
    const { data } = await api.get(`/juegos/intentos/${idintento}`);
    intento.value = data.data;
  } catch (err) {
    console.error("❌ Error cargando intento:", err);
    $q.notify({
      type: "negative",
      message:
        err?.response?.data?.message || "No se pudo cargar el resultado.",
    });
  }
}

const unidadImagenSrc = computed(() => {
  const unidad = intento.value?.curso_juego?.unidad;
  return normalizeImageUrl(unidad?.imagen_url || unidad?.imagen || PLACEHOLDER);
});

/* --- Cálculos --- */
const detalles = computed(() => intento.value?.detalles || {});
const esMemoria = computed(
  () => typeof detalles.value.pares_totales !== "undefined"
);
const esReciclaje = computed(
  () => !esMemoria.value && typeof detalles.value.total_items !== "undefined"
);

/* 🔤 Título dinámico del juego */
const tituloJuegoHeader = computed(() => {
  const cj = intento.value?.curso_juego;
  return (
    cj?.nombre_tema ||
    cj?.juego?.nombre ||
    cj?.juego?.slug ||
    (esReciclaje.value
      ? "Reciclaje"
      : esMemoria.value
      ? "Memoria"
      : "Mecanografía")
  );
});

const totalItems = computed(() => {
  if (esMemoria.value) return Number(detalles.value.pares_totales || 0);
  if (esReciclaje.value) return Number(detalles.value.total_items || 0);
  return (
    Number(intento.value?.aciertos || 0) + Number(intento.value?.errores || 0)
  );
});

const etiquetaItems = computed(() =>
  esMemoria.value ? "pares" : esReciclaje.value ? "objetos" : "palabras"
);

// 👈 aquí ya dejaste “Aciertos” para reciclaje también
const etiquetaAciertos = computed(() =>
  esMemoria.value ? "Pares" : "Aciertos"
);

const tiempoTotal = computed(() => Number(intento.value?.tiempo || 0));
const tiempoFormateado = computed(() => {
  const min = Math.floor(tiempoTotal.value / 60);
  const seg = tiempoTotal.value % 60;
  return `${min}m ${seg}s`;
});
const aciertosN = computed(() => Number(intento.value?.aciertos || 0));
const erroresN = computed(() => Number(intento.value?.errores || 0));
const precisionPct = computed(() => {
  const denom = Math.max(1, aciertosN.value + erroresN.value);
  return Math.round((aciertosN.value / denom) * 100);
});
const progresoPct = computed(() => {
  const tot = Math.max(1, totalItems.value);
  return Math.round((aciertosN.value / tot) * 100);
});
const colorPorcentaje = computed(() =>
  progresoPct.value >=
  (esReciclaje.value ? UMBRAL_RECICLAJE : UMBRAL_APROBACION)
    ? "positive"
    : "negative"
);
const movimientosTxt = computed(() => detalles.value?.movimientos ?? "-");
const rachaMax = computed(() => detalles.value?.racha_max ?? null);
const eficienciaPct = computed(() => {
  const denom = Math.max(1, aciertosN.value + erroresN.value);
  return Math.round((aciertosN.value / denom) * 100);
});
const objetosPorMin = computed(() => {
  const mins = Math.max(1, tiempoTotal.value / 60);
  return (aciertosN.value / mins).toFixed(1);
});
const tiempoRestanteTxt = computed(() => {
  const t = Number(detalles.value?.tiempo_restante ?? 0);
  const m = Math.floor(t / 60);
  const s = t % 60;
  return `${m}m ${s}s`;
});
const ganado = computed(
  () =>
    progresoPct.value >=
    (esReciclaje.value ? UMBRAL_RECICLAJE : UMBRAL_APROBACION)
);
const mensajeOk = computed(() => "¡Excelente desempeño! 🎉");
const mensajeNo = computed(() => "Sigue practicando 💪");

function reintentarJuego() {
  const idcursojuego =
    intento.value?.idcursojuego || intento.value?.curso_juego?.idcursojuego;
  if (!idcursojuego)
    return $q.notify({
      type: "warning",
      message: "No se encontró el id del curso-juego.",
    });
  const name = esMemoria.value
    ? "juego-memoria-play"
    : esReciclaje.value
    ? "juego-reciclaje-play"
    : "juego-mecanografia-play";
  router.push({ name, params: { idcursojuego: String(idcursojuego) } });
}

async function volverUnidad() {
  try {
    const idcurso = intento.value?.curso_juego?.unidad?.curso?.idcurso;
    const idunidad = intento.value?.curso_juego?.unidad?.idunidad;
    if (idcurso && idunidad) {
      await router.push({
        name: "unidad-detalle",
        params: { idcurso, idunidad },
      });
      return;
    }
    router.back();
  } catch (e) {
    console.error(e);
    $q.notify({ type: "negative", message: "No se pudo volver a la unidad." });
  }
}

onMounted(loadResultado);
</script>

<style lang="scss" scoped>
/* estilos igual que ya tenías */
$primary: #b83a2d;
$accent: #ff6b6b;
$secondary: #ecf0f1;
$bg-dark: #111836;
$bg-card: #19193b;

/* 🌌 Fondo general con burbujas */
.resultado-juego-page {
  background: radial-gradient(circle at 15% 0%, #222b55, $bg-dark 70%);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

/* 🔮 Burbujas */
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
    top: 20%;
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

/* 🌊 Ondas inferiores */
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
  border-bottom: 3px solid rgba(184, 58, 45, 0.6);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.8);
  z-index: 2;
}

.hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(0.78);
}

.hero-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0.22));
}

.unidad-info {
  color: $secondary;
}

.unidad-titulo {
  font-size: 2.1rem;
  font-weight: 900;
  color: #ffffff;
  text-shadow: 0 0 10px #a200dc, 0 0 22px #d86cff, 0 0 35px #c47bff;
}

.unidad-curso,
.unidad-descripcion {
  font-size: 1.05rem;
  color: #f0f0f0;
}

/* 🔙 Botón volver */
.boton-volver {
  font-weight: 600;
  border-radius: 999px;
  box-shadow: 0 0 12px rgba(0, 140, 255, 0.7);
}

/* 📊 Resultados */
.resultados-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  position: relative;
  z-index: 2;
}

.resultado-card {
  max-width: 920px;
  border-radius: 26px;
  padding: 36px 32px;
  background: radial-gradient(circle at 10% 0%, #26284e, $bg-card 60%);
  color: $secondary;
  box-shadow: 0 25px 55px rgba(0, 0, 0, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(12px);
}

.text-morado {
  color: lighten($accent, 18%);
  text-shadow: 0 0 8px rgba(255, 255, 255, 0.25);
}

.text-positive {
  color: #00ff88 !important;
  text-shadow: 0 0 10px #39ff14;
}

.text-negative {
  color: #ff6b6b !important;
  text-shadow: 0 0 10px #ff1a1a;
}

/* ✅ Pirámide / stats */
.stats-wrap {
  width: 100%;
}

.stat-box {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 20px;
  padding: 14px 18px;
  min-height: 96px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(6px);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.stat-box:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 38px rgba(0, 0, 0, 0.7);
}

.stat-label {
  color: lighten($accent, 18%);
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
}

.stat-value {
  color: #ffffff;
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: 0.2px;
}

/* Botones */
.q-btn {
  font-weight: 600;
  border-radius: 999px;
  padding: 10px 24px;
  transition: all 0.3s ease;
}

.q-btn[color="deep-purple-6"] {
  background: linear-gradient(135deg, $primary, $accent) !important;
  box-shadow: 0 0 18px rgba(184, 58, 45, 0.7);
}

.q-btn[color="green-6"] {
  background: linear-gradient(135deg, #00ff88, #39ff14) !important;
  box-shadow: 0 0 18px rgba(0, 255, 136, 0.7);
}

/* Separadores */
.q-separator {
  opacity: 0.4;
  border-color: rgba(255, 255, 255, 0.2);
}

/* Responsive */
@media (max-width: 768px) {
  .hero-encabezado {
    height: 220px;
  }

  .unidad-titulo {
    font-size: 1.6rem;
  }

  .resultados-container {
    padding: 32px 12px;
  }

  .resultado-card {
    padding: 26px 18px;
  }
}
</style>

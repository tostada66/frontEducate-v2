<template>
  <q-page class="juegos-page">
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

    <!-- 🔹 Contenedor principal -->
    <div class="juegos-container">
      <!-- 🟪 Portada del juego -->
      <div class="card-encabezado q-mb-lg">
        <JuegoEncabezado
          ref="encabezadoRef"
          tituloDefault="Juego de Memoria"
          colorFondo="indigo-10"
          @update:form="encabezadoData = $event"
        />
      </div>

      <!-- 🃏 Editor de pares -->
      <q-card class="juegos-card q-pa-md q-mb-lg">
        <div class="row items-center justify-between q-mb-md">
          <div class="section-title flex items-center">
            <q-icon name="collections" class="q-mr-sm" />
            Pares de cartas
          </div>
          <q-btn
            class="btn-main"
            icon="add_circle"
            label="Nuevo par"
            @click="agregarPar"
          />
        </div>

        <div v-if="pares.length === 0" class="text-neutral text-center q-pa-md">
          No hay pares creados. Añade uno nuevo para comenzar.
        </div>

        <!-- 🔁 Lista de pares -->
        <div
          v-for="(par, index) in pares"
          :key="par.idpar || index"
          class="par-card q-pa-md q-mb-md"
        >
          <div class="row items-center justify-between q-mb-sm">
            <div class="text-subtitle2 text-weight-medium text-label">
              🃏 Par {{ index + 1 }}
            </div>
            <q-btn
              flat
              round
              dense
              class="icon-btn danger"
              icon="delete_forever"
              @click="eliminarPar(par, index)"
            >
              <q-tooltip>Eliminar par</q-tooltip>
            </q-btn>
          </div>

          <div class="row q-col-gutter-md">
            <!-- Carta A -->
            <div class="col-12 col-md-6">
              <q-input
                v-model="par.texto_a"
                label="Texto de la carta A"
                outlined
                dense
                class="custom-input q-mb-sm"
              />
              <q-file
                outlined
                dense
                accept="image/*"
                label="Seleccionar imagen carta A"
                class="custom-input"
                @update:model-value="
                  (file) => onFileChange(file, par, 'imagen_a')
                "
              >
                <template #prepend>
                  <q-icon name="image" />
                </template>
              </q-file>
              <div v-if="par.imagen_a_url" class="text-center q-mt-sm">
                <q-img
                  :src="par.imagen_a_url"
                  style="width: 100px; height: 100px; border-radius: 8px"
                />
              </div>
            </div>

            <!-- Carta B -->
            <div class="col-12 col-md-6">
              <q-input
                v-model="par.texto_b"
                label="Texto de la carta B"
                outlined
                dense
                class="custom-input q-mb-sm"
              />
              <q-file
                outlined
                dense
                accept="image/*"
                label="Seleccionar imagen carta B"
                class="custom-input"
                @update:model-value="
                  (file) => onFileChange(file, par, 'imagen_b')
                "
              >
                <template #prepend>
                  <q-icon name="image" />
                </template>
              </q-file>
              <div v-if="par.imagen_b_url" class="text-center q-mt-sm">
                <q-img
                  :src="par.imagen_b_url"
                  style="width: 100px; height: 100px; border-radius: 8px"
                />
              </div>
            </div>
          </div>
        </div>
      </q-card>

      <!-- 💾 Botones inferiores -->
      <div class="acciones-finales text-center q-mt-md">
        <q-btn
          class="btn-main q-mr-sm"
          icon="save"
          label="Guardar juego"
          :loading="guardando"
          @click="guardarJuego"
        />
        <q-btn
          class="back-button"
          icon="arrow_back"
          label="Volver"
          @click="volverJuegos"
        />
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { api } from "boot/axios";
import JuegoEncabezado from "components/JuegoEncabezado.vue";

const $q = useQuasar();
const route = useRoute();
const router = useRouter();

const idcurso = route.params.idcurso;
const idunidad = route.params.idunidad;
const idcursojuego = route.params.idcursojuego;

const encabezadoRef = ref(null);
const encabezadoData = ref({});
const pares = ref([]);
const guardando = ref(false);

// 📦 Cargar pares existentes
async function cargarPares() {
  try {
    const { data } = await api.get(`/curso-juego/${idcursojuego}/cartas`);

    pares.value = (data.data || []).map((p) => ({
      idpar: p.idpar,
      texto_a: p.texto_a ?? p.nombre_a ?? "",
      texto_b: p.texto_b ?? p.nombre_b ?? "",
      imagen_a_url: p.imagen_a_url ?? (p.imagen_a ? p.imagen_a : null),
      imagen_b_url: p.imagen_b_url ?? (p.imagen_b ? p.imagen_b : null),
    }));
  } catch (e) {
    console.warn("⚠️ No se pudieron cargar las cartas:", e);
  }
}

// ➕ Nuevo par
function agregarPar() {
  pares.value.push({
    texto_a: "",
    texto_b: "",
    imagen_a_url: null,
    imagen_b_url: null,
  });
}

// ❌ Eliminar par
function eliminarPar(par, index) {
  if (!par.idpar) {
    pares.value.splice(index, 1);
    return;
  }

  $q.dialog({
    title: "Eliminar par",
    message: "¿Seguro que deseas eliminar este par?",
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await api.delete(`/curso-juego/carta/${par.idpar}`);
      pares.value.splice(index, 1);
      $q.notify({ type: "positive", message: "Par eliminado correctamente" });
    } catch (e) {
      $q.notify({ type: "negative", message: "Error al eliminar el par" });
    }
  });
}

// 🖼️ Cargar imagen local (vista previa)
function onFileChange(file, par, campo) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    par[`${campo}_url`] = e.target.result;
  };
  reader.readAsDataURL(file);
}

// 💾 Guardar encabezado y pares
async function guardarJuego() {
  try {
    guardando.value = true;

    // 🟣 Guardar encabezado
    const form = encabezadoRef.value?.form || encabezadoData.value;
    const fd = new FormData();
    fd.append("nombre_tema", form.nombre_tema || "");
    fd.append("nivel", form.nivel || 1);
    fd.append("activo", form.activo ? 1 : 0);
    if (form.imagenFile) fd.append("imagen", form.imagenFile);

    await api.post(`/curso-juego/${idcursojuego}?_method=PUT`, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    // 🧩 Guardar / actualizar pares
    for (const p of pares.value) {
      if (p.idpar) {
        await api.put(`/curso-juego/carta/${p.idpar}`, {
          texto_a: p.texto_a,
          texto_b: p.texto_b,
          imagen_a: p.imagen_a_url,
          imagen_b: p.imagen_b_url,
        });
      } else {
        await api.post(`/curso-juego/${idcursojuego}/cartas`, {
          pares: [
            {
              texto_a: p.texto_a,
              texto_b: p.texto_b,
              imagen_a: p.imagen_a_url,
              imagen_b: p.imagen_b_url,
            },
          ],
        });
      }
    }

    $q.notify({
      type: "positive",
      message: "Juego de memoria guardado correctamente.",
    });

    router.push({ name: "juegos-unidad", params: { idcurso, idunidad } });
  } catch (e) {
    console.error("❌ Error al guardar:", e);
    $q.notify({
      type: "negative",
      message: "Error al guardar el juego.",
    });
  } finally {
    guardando.value = false;
  }
}

// 🔙 Volver
function volverJuegos() {
  router.push({ name: "juegos-unidad", params: { idcurso, idunidad } });
}

onMounted(() => cargarPares());
</script>

<style lang="scss" scoped>
// 🎨 Paleta (misma de los otros juegos)
$primary: #b83a2d;
$accent: #ff6b6b;
$secondary: #ecf0f1;
$neutral: #7f8c8d;
$bg-dark: #111836;
$bg-card: #19193b;

/* ---------- Página y fondo ---------- */
.juegos-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  background: $bg-dark;
  position: relative;
  overflow-x: hidden;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

.juegos-container {
  width: 100%;
  max-width: 1100px;
  padding: 1.5rem 0.75rem 2rem;
  position: relative;
  z-index: 2;
  color: $secondary;
}

/* ---------- Burbujas ---------- */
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
  animation: bubbleFloat 18s infinite ease-in-out;

  &.bubble-1 {
    width: 150px;
    height: 150px;
    background: radial-gradient(circle, $accent, $primary);
    left: 8%;
    top: 10%;
  }

  &.bubble-2 {
    width: 110px;
    height: 110px;
    background: radial-gradient(circle, #f39c12, $accent);
    left: 78%;
    top: 18%;
  }

  &.bubble-3 {
    width: 280px;
    height: 280px;
    background: radial-gradient(circle, $primary, $bg-card);
    left: 60%;
    bottom: -5%;
  }

  &.bubble-4 {
    width: 90px;
    height: 90px;
    background: radial-gradient(circle, $accent, transparent);
    left: 30%;
    bottom: 10%;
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

/* ---------- Ondas ---------- */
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
    rgba(255, 107, 107, 0.22),
    transparent
  );
  animation: wave 14s ease-in-out infinite;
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

/* ---------- Cards ---------- */
.juegos-card {
  background: rgba(25, 25, 59, 0.78);
  backdrop-filter: blur(20px);
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 25px 45px rgba(0, 0, 0, 0.35);
}

/* Portada del juego */
.card-encabezado :deep(.q-card) {
  background: rgba(25, 25, 59, 0.85) !important;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 25px 45px rgba(0, 0, 0, 0.35);
}

/* Título de portada blanco y toggle blanco */
.card-encabezado :deep(.text-primary) {
  color: #ffffff !important;
}
.card-encabezado :deep(.q-toggle__label) {
  color: #ffffff !important;
}

/* Inputs dentro de la portada */
.card-encabezado :deep(.q-field__control) {
  background: rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(10px);
}
.card-encabezado :deep(.q-field__native),
.card-encabezado :deep(.q-field__input),
.card-encabezado :deep(.q-field__label) {
  color: $secondary;
}

/* ---------- Inputs generales ---------- */
.custom-input {
  :deep(.q-field__control) {
    background: rgba(255, 255, 255, 0.06);
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.22);
    backdrop-filter: blur(10px);
  }

  :deep(.q-field__native),
  :deep(.q-field__input),
  :deep(.q-field__label) {
    color: $secondary;
  }

  &.q-field--focused :deep(.q-field__control) {
    border-color: $accent;
    box-shadow: 0 0 0 3px rgba(255, 107, 107, 0.2);
  }
}

/* ---------- Card de cada par ---------- */
.par-card {
  background: rgba(17, 24, 54, 0.9);
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.text-label {
  color: $secondary;
}

.text-neutral {
  color: $neutral;
}

/* ---------- Título sección ---------- */
.section-title {
  color: $secondary;
  font-weight: 600;
  font-size: 1.05rem;

  .q-icon {
    color: $accent;
  }
}

/* ---------- Botones ---------- */
.btn-main {
  padding: 0.6rem 1.4rem !important;
  background: linear-gradient(135deg, $primary, $accent) !important;
  border-radius: 999px !important;
  border: none !important;
  color: #fff !important;
  font-weight: 600 !important;
  text-transform: none !important;
  box-shadow: 0 10px 25px rgba(184, 58, 45, 0.45) !important;
  transition: all 0.3s ease !important;

  &:hover {
    transform: translateY(-1px) !important;
    box-shadow: 0 15px 35px rgba(184, 58, 45, 0.6) !important;
  }
}

.back-button {
  padding: 0.6rem 1.4rem !important;
  border-radius: 999px !important;
  background: rgba(255, 255, 255, 0.05) !important;
  border: 1px solid rgba(255, 255, 255, 0.22) !important;
  color: $accent !important;
  font-weight: 500 !important;
  text-transform: none !important;

  &:hover {
    background: rgba(255, 255, 255, 0.1) !important;
    border-color: $accent !important;
    color: $primary !important;
  }
}

.icon-btn {
  &.danger {
    color: #e74c3c !important;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.08) !important;
  }
}

/* ---------- Responsive ---------- */
@media (max-width: 768px) {
  .juegos-container {
    padding: 1.2rem 0.4rem 1.6rem;
  }
}
</style>

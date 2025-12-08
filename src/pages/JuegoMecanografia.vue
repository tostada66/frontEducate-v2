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
      <!-- 🧩 Portada del juego -->
      <div class="card-encabezado q-mb-lg">
        <JuegoEncabezado
          ref="encabezadoRef"
          tituloDefault="Mecanografía"
          colorFondo="indigo-10"
          @update:form="encabezadoData = $event"
        />
      </div>

      <!-- 🧠 Sección: agregar palabra -->
      <q-card class="juegos-card q-pa-md q-mb-lg">
        <div class="row items-center justify-between q-mb-md">
          <div class="section-title flex items-center">
            <q-icon name="keyboard" class="q-mr-sm" />
            Agregar nueva palabra
          </div>
        </div>

        <div class="row q-col-gutter-md items-end">
          <!-- 📝 Palabra -->
          <div class="col-12 col-md-5">
            <q-input
              v-model="nueva.palabra"
              label="Palabra o frase"
              outlined
              dense
              maxlength="255"
              class="custom-input"
              @keyup.enter.stop
            />
          </div>

          <!-- ⏱ Tiempo -->
          <div class="col-12 col-md-3">
            <q-input
              v-model.number="nueva.tiempo"
              type="number"
              label="Tiempo (segundos)"
              outlined
              dense
              min="1"
              class="custom-input"
            />
          </div>

          <!-- 🎯 Dificultad -->
          <div class="col-12 col-md-3">
            <q-select
              v-model="nueva.dificultad"
              :options="dificultades"
              label="Dificultad"
              outlined
              dense
              class="custom-input"
            />
          </div>

          <!-- ➕ Botón agregar (más ancho para que no se superponga) -->
          <div class="col-12 col-md-2 flex justify-end q-mt-sm q-mt-md-0">
            <q-btn
              class="btn-main full-width-md"
              icon="add_circle"
              label="Agregar"
              :disable="!nueva.palabra"
              @click="agregarPalabra"
            />
          </div>
        </div>
      </q-card>

      <!-- 📋 Tabla de palabras -->
      <q-card class="juegos-card q-mb-xl">
        <q-card-section class="table-header">
          Palabras registradas
        </q-card-section>

        <q-table
          :rows="palabras"
          :columns="columnas"
          row-key="idpalabra"
          flat
          bordered
          separator="horizontal"
          no-data-label="Aún no hay palabras registradas"
          class="juegos-table"
        >
          <!-- ⚙️ Acciones -->
          <template #body-cell-acciones="props">
            <q-td align="center" class="q-gutter-xs">
              <q-btn
                round
                flat
                dense
                class="icon-btn primary"
                icon="edit"
                @click="editarPalabra(props.row)"
              >
                <q-tooltip>Editar</q-tooltip>
              </q-btn>

              <q-btn
                round
                flat
                dense
                class="icon-btn danger"
                icon="delete"
                @click="eliminarPalabra(props.row)"
              >
                <q-tooltip>Eliminar</q-tooltip>
              </q-btn>
            </q-td>
          </template>
        </q-table>
      </q-card>

      <!-- 💾 Botones inferiores -->
      <div class="acciones-finales text-center q-mt-md">
        <q-btn
          class="btn-main submit-button q-mr-sm"
          icon="save"
          label="Guardar Juego"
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

      <!-- ✏️ Modal edición -->
      <q-dialog v-model="dialogoEditar">
        <q-card class="modal-card">
          <q-card-section class="modal-header">
            <div class="text-h6 text-bold">Editar palabra</div>
          </q-card-section>

          <q-card-section class="q-gutter-md">
            <q-input
              v-model="editando.palabra"
              label="Palabra o frase"
              outlined
              dense
              class="custom-input"
            />
            <q-input
              v-model.number="editando.tiempo"
              type="number"
              label="Tiempo (segundos)"
              outlined
              dense
              class="custom-input"
            />
            <q-select
              v-model="editando.dificultad"
              :options="dificultades"
              label="Dificultad"
              outlined
              dense
              class="custom-input"
            />
          </q-card-section>

          <q-card-actions align="right" class="q-pa-md">
            <q-btn flat label="Cancelar" class="btn-cancel" v-close-popup />
            <q-btn
              label="Actualizar"
              class="btn-main"
              @click="actualizarPalabra"
            />
          </q-card-actions>
        </q-card>
      </q-dialog>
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

const palabras = ref([]);
const dificultades = ref(["fácil", "medio", "difícil"]);
const nueva = ref({ palabra: "", tiempo: 10, dificultad: "fácil" });
const editando = ref({});
const dialogoEditar = ref(false);
const guardando = ref(false);

// 📊 Columnas
const columnas = [
  { name: "palabra", label: "Palabra", field: "palabra", align: "left" },
  { name: "tiempo", label: "Tiempo (s)", field: "tiempo", align: "center" },
  {
    name: "dificultad",
    label: "Dificultad",
    field: "dificultad",
    align: "center",
  },
  { name: "acciones", label: "Acciones", align: "center" },
];

// 📦 Cargar palabras
async function cargarPalabras() {
  try {
    const { data } = await api.get(`/curso-juego/${idcursojuego}/palabras`);
    palabras.value = data.data || [];
  } catch (e) {
    console.warn("⚠️ No hay datos aún o error:", e);
  }
}

// ➕ Agregar palabra
function agregarPalabra() {
  palabras.value.push({
    ...nueva.value,
    activo: true,
    idpalabra: Date.now(),
  });
  nueva.value = { palabra: "", tiempo: 10, dificultad: "fácil" };
}

// ✏️ Editar palabra
function editarPalabra(row) {
  editando.value = { ...row };
  dialogoEditar.value = true;
}

// 💾 Actualizar palabra
function actualizarPalabra() {
  const index = palabras.value.findIndex(
    (p) => p.idpalabra === editando.value.idpalabra
  );
  if (index !== -1) palabras.value[index] = { ...editando.value };
  dialogoEditar.value = false;
  $q.notify({ type: "positive", message: "Palabra actualizada" });
}

// ❌ Eliminar palabra
function eliminarPalabra(row) {
  $q.dialog({
    title: "Eliminar palabra",
    message: `¿Eliminar "${row.palabra}"?`,
    cancel: true,
    persistent: true,
  }).onOk(() => {
    palabras.value = palabras.value.filter(
      (p) => p.idpalabra !== row.idpalabra
    );
  });
}

// 💾 Guardar todo
async function guardarJuego() {
  try {
    guardando.value = true;

    const form = encabezadoRef.value?.form || encabezadoData.value;
    const fd = new FormData();
    fd.append("nombre_tema", form.nombre_tema || "");
    fd.append("nivel", form.nivel || 1);
    if (form.imagenFile) fd.append("imagen", form.imagenFile);

    // Guardar cabecera
    await api.post(`/curso-juego/${idcursojuego}?_method=PUT`, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    // Guardar palabras
    if (!palabras.value.length) {
      $q.notify({
        type: "warning",
        message: "Agrega al menos una palabra antes de guardar.",
      });
      return;
    }

    await api.post(`/curso-juego/${idcursojuego}/guardar`, {
      palabras: palabras.value,
    });

    $q.notify({
      type: "positive",
      message: "Juego guardado correctamente.",
    });

    router.push({ name: "juegos-unidad", params: { idcurso, idunidad } });
  } catch (e) {
    console.error(e);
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

onMounted(() => cargarPalabras());
</script>

<style lang="scss" scoped>
// 🎨 Paleta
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

/* Título de portada blanco */
.card-encabezado :deep(.text-primary) {
  color: #ffffff !important;
}

/* Toggle "Activo" en blanco */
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

/* ---------- Inputs sección palabras ---------- */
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

/* ---------- Títulos ---------- */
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
  &.primary {
    color: $accent !important;
  }
  &.danger {
    color: #e74c3c !important;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.08) !important;
  }
}

/* ---------- Tabla ---------- */
.juegos-table {
  :deep(thead tr) {
    background: rgba(25, 25, 59, 0.9);
  }

  :deep(th) {
    color: $secondary;
    font-weight: 600;
    border-color: rgba(255, 255, 255, 0.06);
  }

  :deep(tbody tr:nth-child(even)) {
    background: rgba(17, 24, 54, 0.9);
  }

  :deep(tbody tr:nth-child(odd)) {
    background: rgba(17, 24, 54, 0.8);
  }

  :deep(td) {
    border-color: rgba(255, 255, 255, 0.04);
    color: $secondary;
  }
}

.table-header {
  padding: 0.9rem 1.2rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  color: $secondary;
  font-weight: 600;
}

/* ---------- Modal ---------- */
.modal-card {
  background: rgba(25, 25, 59, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 25px 45px rgba(0, 0, 0, 0.4);
}

.modal-header {
  padding: 0.8rem 1.2rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  background: linear-gradient(90deg, #4b0082, #6a11cb);
  color: #fff;
}

/* Botón cancelar del modal */
.btn-cancel {
  padding: 0.6rem 1.4rem !important;
  background: rgba(255, 255, 255, 0.1) !important;
  border: 1px solid rgba(255, 255, 255, 0.25) !important;
  border-radius: 12px !important;
  color: $secondary !important;
}

/* ---------- Responsive ---------- */
@media (max-width: 768px) {
  .juegos-container {
    padding: 1.2rem 0.4rem 1.6rem;
  }

  .full-width-md {
    width: 100%;
  }
}
</style>

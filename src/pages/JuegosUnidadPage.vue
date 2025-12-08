<template>
  <q-page class="juegos-page q-pa-md">
    <!-- 🎨 Fondo animado con burbujas y ondas -->
    <div class="bubble-bg">
      <div class="bubble bubble-1"></div>
      <div class="bubble bubble-2"></div>
      <div class="bubble bubble-3"></div>
      <div class="bubble bubble-4"></div>
    </div>
    <div class="wave-bg">
      <div class="wave"></div>
    </div>

    <!-- 🧩 Contenedor principal -->
    <div class="juegos-container q-mx-auto">
      <!-- 🔹 Encabezado -->
      <div class="row items-center justify-between q-mb-md header-row">
        <div class="text-h6 text-weight-bold flex items-center header-title">
          <q-icon name="sports_esports" size="30px" class="q-mr-sm icon-main" />
          Juegos de la Unidad
        </div>

        <div class="row q-gutter-sm header-actions">
          <q-btn
            class="btn-main"
            icon="add_circle"
            label="Nuevo Juego"
            @click="abrirSelector"
            :loading="cargandoTipos"
          />
          <q-btn
            class="btn-ghost"
            icon="arrow_back"
            label="Volver a las Unidades"
            @click="volverUnidades"
          />
        </div>
      </div>

      <!-- 🔍 Filtros -->
      <q-card flat class="juegos-card q-mb-md">
        <q-card-section>
          <div class="row q-col-gutter-md filtro-row">
            <div class="col-12 col-md-6">
              <q-input
                dense
                v-model="filtroTexto"
                placeholder="Buscar por nombre, tipo o tema..."
                clearable
                debounce="200"
                class="custom-input"
              >
                <template #prepend>
                  <q-icon name="search" />
                </template>
              </q-input>
            </div>

            <div class="col-12 col-md-3">
              <q-select
                dense
                v-model="filtroEstado"
                :options="[
                  { label: 'Todos', value: 'todos' },
                  { label: 'Activos', value: 'activos' },
                  { label: 'Inactivos', value: 'inactivos' },
                ]"
                emit-value
                map-options
                label="Estado"
                class="custom-input"
              />
            </div>
          </div>
        </q-card-section>
      </q-card>

      <!-- 📋 Tabla de juegos -->
      <q-card flat class="juegos-card">
        <q-card-section class="q-pa-none">
          <q-table
            :rows="juegosFiltrados"
            :columns="columnas"
            row-key="idcursojuego"
            flat
            separator="horizontal"
            :loading="cargando"
            no-data-label="No hay juegos registrados en esta unidad"
            class="juegos-table"
          >
            <!-- 🟩 Portada -->
            <template #body-cell-imagen="props">
              <q-td align="center">
                <q-img
                  v-if="props.row.imagen_url"
                  :src="props.row.imagen_url"
                  spinner-color="primary"
                  style="width: 80px; height: 80px; border-radius: 10px"
                />
                <div v-else class="text-neutral text-caption">Sin imagen</div>
              </q-td>
            </template>

            <!-- 🎮 Tipo de juego -->
            <template #body-cell-tipo="props">
              <q-td align="center">
                <q-chip class="chip-tipo" icon="category" dense>
                  {{ props.row.juego?.nombre || "Sin tipo" }}
                </q-chip>
              </q-td>
            </template>

            <!-- 🟢 Estado -->
            <template #body-cell-activo="props">
              <q-td align="center">
                <q-badge
                  :class="props.row.activo ? 'badge-activo' : 'badge-inactivo'"
                  :label="props.row.activo ? 'Activo' : 'Inactivo'"
                />
              </q-td>
            </template>

            <!-- ⚙️ Acciones -->
            <template #body-cell-acciones="props">
              <q-td align="center" class="q-gutter-xs">
                <q-btn
                  round
                  dense
                  flat
                  class="icon-btn primary"
                  icon="play_arrow"
                  @click="abrirJuego(props.row)"
                >
                  <q-tooltip>Abrir juego</q-tooltip>
                </q-btn>

                <q-btn
                  v-if="props.row.activo"
                  round
                  dense
                  flat
                  class="icon-btn danger"
                  icon="delete_forever"
                  @click="darDeBaja(props.row)"
                >
                  <q-tooltip>Dar de baja</q-tooltip>
                </q-btn>

                <q-btn
                  v-else
                  round
                  dense
                  flat
                  class="icon-btn success"
                  icon="refresh"
                  @click="reactivarJuego(props.row)"
                >
                  <q-tooltip>Reactivar</q-tooltip>
                </q-btn>
              </q-td>
            </template>
          </q-table>
        </q-card-section>
      </q-card>
    </div>

    <!-- 🧠 Modal: Selector de tipo de juego -->
    <q-dialog v-model="selectorAbierto" persistent>
      <q-card class="modal-selector">
        <q-card-section class="encabezado-modal text-center">
          <q-icon name="category" size="28px" class="q-mr-sm" />
          <span class="text-h6 text-weight-bold">
            Selecciona el tipo de juego
          </span>
        </q-card-section>

        <q-card-section v-if="!cargandoTipos" class="q-pa-lg modal-body">
          <div class="row q-col-gutter-xl justify-center">
            <div
              v-for="tipo in tiposJuegos"
              :key="tipo.idjuego"
              class="col-12 col-sm-6 col-md-4 flex justify-center"
            >
              <q-card
                class="tipo-card cursor-pointer text-left q-pa-md q-mb-md full-width"
                @click="crearJuego(tipo)"
              >
                <q-card-section>
                  <div class="nombre-tipo">{{ tipo.nombre }}</div>
                  <div class="descripcion-tipo">
                    {{ tipo.descripcion || "Sin descripción disponible." }}
                  </div>
                </q-card-section>
              </q-card>
            </div>
          </div>
        </q-card-section>

        <q-card-section v-else class="flex flex-center q-my-lg">
          <q-spinner color="primary" size="40px" />
        </q-card-section>

        <q-card-actions align="center" class="q-pb-md">
          <q-btn flat label="Cancelar" class="btn-cancel" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useQuasar } from "quasar";
import { api } from "boot/axios";

const $q = useQuasar();
const router = useRouter();
const route = useRoute();

const juegos = ref([]);
const tiposJuegos = ref([]);
const cargando = ref(false);
const cargandoTipos = ref(false);
const selectorAbierto = ref(false);

// 🔍 Filtros
const filtroTexto = ref("");
const filtroEstado = ref("todos");

// 📊 Columnas
const columnas = [
  { name: "imagen", label: "Portada", field: "imagen_url", align: "center" },
  {
    name: "tipo",
    label: "Tipo de juego",
    field: (row) => row.juego?.nombre,
    align: "center",
  },
  {
    name: "nombre_tema",
    label: "Nombre / Tema",
    field: "nombre_tema",
    align: "left",
  },
  { name: "nivel", label: "Nivel", field: "nivel", align: "center" },
  { name: "activo", label: "Estado", field: "activo", align: "center" },
  { name: "acciones", label: "Acciones", align: "center" },
];

// 📦 Cargar juegos
const cargarJuegos = async () => {
  cargando.value = true;
  try {
    const { data } = await api.get(`/juegos/unidad/${route.params.idunidad}`);
    juegos.value = data.data || [];
  } catch (e) {
    console.error(e);
    $q.notify({ type: "negative", message: "Error al cargar los juegos." });
  } finally {
    cargando.value = false;
  }
};

// 📊 Filtro reactivo
const juegosFiltrados = computed(() => {
  return juegos.value.filter((j) => {
    const texto = filtroTexto.value.toLowerCase();
    const coincideTexto =
      j.nombre_tema?.toLowerCase().includes(texto) ||
      j.juego?.nombre?.toLowerCase().includes(texto) ||
      texto === "";
    const coincideEstado =
      filtroEstado.value === "todos" ||
      (filtroEstado.value === "activos" && j.activo) ||
      (filtroEstado.value === "inactivos" && !j.activo);
    return coincideTexto && coincideEstado;
  });
});

// 🧭 Volver
function volverUnidades() {
  router.push({
    name: "unidades-list",
    params: { idcurso: route.params.idcurso },
  });
}

// ▶️ Abrir juego
function abrirJuego(juego) {
  const nombre = (juego.juego?.nombre || "").toLowerCase();
  let ruta = "juego-mecanografia";

  if (nombre.includes("memoria") || nombre.includes("cartas")) {
    ruta = "juego-memoria";
  } else if (
    nombre.includes("reciclaje") ||
    nombre.includes("recycle") ||
    nombre.includes("operaciones") || // 👈 nuevo
    nombre.includes("clasifica") // 👈 nuevo
  ) {
    // mantenemos el nombre de ruta que ya tienes para este juego
    ruta = "juego-reciclaje";
  }

  router.push({
    name: ruta,
    params: {
      idcurso: route.params.idcurso,
      idunidad: route.params.idunidad,
      idcursojuego: juego.idcursojuego,
    },
  });
}

// 🗑 Dar de baja
async function darDeBaja(juego) {
  $q.dialog({
    title: "Dar de baja",
    message: `¿Dar de baja el juego "${juego.nombre_tema || "sin nombre"}"?`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await api.patch(`/curso-juego/${juego.idcursojuego}/baja`);
      $q.notify({
        type: "warning",
        message: "Juego dado de baja correctamente.",
      });
      cargarJuegos();
    } catch {
      $q.notify({
        type: "negative",
        message: "Error al dar de baja el juego.",
      });
    }
  });
}

// ♻️ Reactivar
async function reactivarJuego(juego) {
  try {
    await api.patch(`/curso-juego/${juego.idcursojuego}/reactivar`);
    $q.notify({ type: "positive", message: "Juego reactivado correctamente." });
    cargarJuegos();
  } catch {
    $q.notify({ type: "negative", message: "Error al reactivar el juego." });
  }
}

// ➕ Crear juego nuevo
async function crearJuego(tipo) {
  selectorAbierto.value = false;
  try {
    const { data } = await api.post(`/juegos/unidad/${route.params.idunidad}`, {
      idjuego: tipo.idjuego,
    });
    const cursoJuego = data.data || data;

    const nombre = (tipo.nombre || "").toLowerCase();
    let ruta = "juego-mecanografia";

    if (nombre.includes("memoria") || nombre.includes("cartas")) {
      ruta = "juego-memoria";
    } else if (
      nombre.includes("reciclaje") ||
      nombre.includes("recycle") ||
      nombre.includes("operaciones") || // 👈 nuevo
      nombre.includes("clasifica") // 👈 nuevo
    ) {
      ruta = "juego-reciclaje";
    }

    router.push({
      name: ruta,
      params: {
        idcurso: route.params.idcurso,
        idunidad: route.params.idunidad,
        idcursojuego: cursoJuego.idcursojuego,
      },
    });
  } catch {
    $q.notify({ type: "negative", message: "Error al crear el juego." });
  }
}

// 🔄 Cargar tipos
async function cargarTiposJuegos() {
  cargandoTipos.value = true;
  try {
    const { data } = await api.get("/juegos");
    tiposJuegos.value = data.data || data;
  } catch {
    $q.notify({
      type: "negative",
      message: "Error al cargar tipos de juegos.",
    });
  } finally {
    cargandoTipos.value = false;
  }
}

function abrirSelector() {
  selectorAbierto.value = true;
  cargarTiposJuegos();
}

onMounted(() => cargarJuegos());
</script>

<style lang="scss" scoped>
/* (todo tu CSS igual que antes, no toqué estilos) */

// 🎨 Variables de colores (mismas que registro)
$primary: #b83a2d;
$accent: #ff6b6b;
$secondary: #ecf0f1;
$neutral: #7f8c8d;
$bg-dark: #111836;
$bg-card: #19193b;
$warning: #f39c12;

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

/* ---------- Fondo burbujas ---------- */
.bubble-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
}

.bubble {
  position: absolute;
  border-radius: 50%;
  opacity: 0.22; // más fuertes
  animation: bubbleFloat 22s infinite ease-in-out;

  &.bubble-1 {
    width: 140px;
    height: 140px;
    background: radial-gradient(circle, $accent, $primary);
    left: 8%;
    animation-delay: 0s;
  }

  &.bubble-2 {
    width: 110px;
    height: 110px;
    background: radial-gradient(circle, $warning, $accent);
    left: 78%;
    animation-delay: 4s;
  }

  &.bubble-3 {
    width: 260px;
    height: 260px;
    background: radial-gradient(circle, $primary, $bg-card);
    left: 60%;
    animation-delay: 8s;
  }

  &.bubble-4 {
    width: 90px;
    height: 90px;
    background: radial-gradient(circle, $accent, transparent);
    left: 32%;
    animation-delay: 12s;
  }
}

/* más movimiento (suben, bajan y se mueven un poco en X) */
@keyframes bubbleFloat {
  0% {
    transform: translate(-20px, 110vh) scale(0.4);
    opacity: 0;
  }
  20% {
    transform: translate(10px, 70vh) scale(0.9);
    opacity: 0.3;
  }
  50% {
    transform: translate(25px, 30vh) scale(1.2);
    opacity: 0.35;
  }
  80% {
    transform: translate(-10px, -5vh) scale(1.3);
    opacity: 0.25;
  }
  100% {
    transform: translate(-40px, -30vh) scale(1.4);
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
  background: linear-gradient(180deg, transparent, rgba(255, 107, 107, 0.05));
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
    rgba(184, 58, 45, 0.1),
    transparent,
    rgba(255, 107, 107, 0.1),
    transparent
  );
  animation: wave 18s ease-in-out infinite;
}

@keyframes wave {
  0%,
  100% {
    transform: translateX(-50%) rotate(0deg);
  }
  50% {
    transform: translateX(-45%) rotate(180deg);
  }
}

/* ---------- Contenedor ---------- */
.juegos-container {
  width: 100%;
  max-width: 1100px;
  padding: 1.5rem 0.75rem 2rem;
  position: relative;
  z-index: 2;
  color: $secondary;
}

/* Encabezado */
.header-row {
  margin-bottom: 0.6rem;
}

.header-title {
  color: $secondary;
}

.icon-main {
  color: $accent;
}

/* ---------- Cards ---------- */
.juegos-card {
  background: rgba(25, 25, 59, 0.7);
  backdrop-filter: blur(20px);
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 25px 45px rgba(0, 0, 0, 0.35);

  & + .juegos-card {
    margin-top: 0.75rem;
  }
}

/* ---------- Inputs ---------- */
.custom-input {
  :deep(.q-field__control) {
    background: rgba(255, 255, 255, 0.06);
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.22);
    backdrop-filter: blur(10px);
  }

  :deep(.q-field__native) {
    color: $secondary;
  }

  :deep(.q-field__label) {
    color: $neutral;
  }

  &.q-field--focused :deep(.q-field__control) {
    border-color: $accent;
    box-shadow: 0 0 0 3px rgba(255, 107, 107, 0.15);
  }
}

/* ---------- Botones ---------- */
.header-actions {
  .q-btn {
    min-width: 150px;
  }
}

:deep(.btn-main) {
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

:deep(.btn-ghost) {
  padding: 0.6rem 1.3rem !important;
  border-radius: 999px !important;
  background: rgba(255, 255, 255, 0.05) !important;
  border: 1px solid rgba(255, 255, 255, 0.22) !important;
  color: $accent !important;
  font-weight: 500 !important;
  text-transform: none !important;
  transition: all 0.3s ease !important;

  &:hover {
    background: rgba(255, 255, 255, 0.1) !important;
    border-color: $accent !important;
    color: $primary !important;
  }
}

/* Icon buttons */
:deep(.icon-btn) {
  &.primary {
    color: $accent !important;
  }
  &.danger {
    color: #e74c3c !important;
  }
  &.success {
    color: #2ecc71 !important;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.08) !important;
  }
}

/* ---------- Tabla ---------- */
.juegos-table {
  :deep(.q-table__container) {
    background: transparent;
  }

  :deep(thead tr) {
    background: rgba(25, 25, 59, 0.95);
  }

  :deep(th) {
    color: $secondary;
    font-weight: 600;
    border-color: rgba(255, 255, 255, 0.06);
  }

  :deep(tbody tr) {
    background-color: rgba(20, 20, 55, 0.96);
  }

  :deep(tbody tr:nth-child(even)) {
    background-color: rgba(28, 28, 70, 0.96);
  }

  :deep(tbody tr:hover) {
    background-color: rgba(40, 40, 90, 0.98);
  }

  :deep(td) {
    border-color: rgba(255, 255, 255, 0.04);
    color: $secondary;
  }
}

.text-neutral {
  color: $neutral;
}

/* Chips y badges */
.chip-tipo {
  background: rgba(255, 255, 255, 0.06);
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: $secondary;
}

.badge-activo {
  background: rgba(46, 204, 113, 0.15);
  color: #2ecc71;
  border-radius: 999px;
  padding: 0.2rem 0.7rem;
}

.badge-inactivo {
  background: rgba(231, 76, 60, 0.15);
  color: #e74c3c;
  border-radius: 999px;
  padding: 0.2rem 0.7rem;
}

/* ---------- Modal ---------- */
.modal-selector {
  max-width: 650px;
  width: 100%;
  background: rgba(25, 25, 59, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 25px 45px rgba(0, 0, 0, 0.3);
  color: $secondary;
}

.encabezado-modal {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  color: $secondary;

  .q-icon {
    color: $accent;
  }
}

.modal-body {
  padding-top: 1.2rem;
}

.tipo-card {
  width: 240px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);

  &:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: $accent;
    transform: translateY(-2px);
    box-shadow: 0 15px 35px rgba(255, 107, 107, 0.35);
  }
}

.nombre-tipo {
  font-weight: 600;
  font-size: 1.05rem;
  margin-bottom: 0.25rem;
}

.descripcion-tipo {
  font-size: 0.85rem;
  color: $neutral;
}

:deep(.btn-cancel) {
  padding: 0.7rem 2rem !important;
  background: rgba(255, 255, 255, 0.1) !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  border-radius: 12px !important;
  color: $secondary !important;
  font-size: 0.9rem !important;
  font-weight: 500 !important;

  &:hover {
    background: rgba(255, 255, 255, 0.15) !important;
    border-color: $neutral !important;
  }
}

/* ---------- Responsive ---------- */
@media (max-width: 768px) {
  .juegos-container {
    padding: 1.2rem 0.4rem 1.6rem;
  }

  .header-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.6rem;
  }

  .header-actions .q-btn {
    min-width: 0;
    width: 100%;
  }

  .tipo-card {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .juegos-container {
    padding-top: 1rem;
  }

  .header-title {
    font-size: 1.1rem;
  }
}
</style>

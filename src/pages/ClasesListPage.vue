<template>
  <q-page class="clases-page q-pa-md">
    <div class="clases-container">
      <!-- 🧭 Encabezado -->
      <div class="row items-center q-mb-md clases-header">
        <!-- Botón volver -->
        <q-btn
          color="secondary"
          label="Volver a Unidades"
          icon="arrow_back"
          class="btn-back"
          @click="goBackUnidades"
        />

        <q-space />

        <!-- Título -->
        <div class="clases-title">Clases de la Unidad</div>

        <q-space />

        <!-- Botón nueva clase (solo si curso editable según flujo) -->
        <q-btn
          v-if="cursoEditable"
          color="primary"
          icon="add"
          label="Nueva Clase"
          class="btn-new"
          @click="goCreateClase"
        />
      </div>

      <!-- 🔎 Filtro -->
      <div class="row q-col-gutter-md q-mb-md clases-filter-row">
        <div class="col-12 col-md-4">
          <q-input
            v-model="filtroTitulo"
            outlined
            dense
            debounce="300"
            placeholder="Buscar por título"
            class="clases-filter"
          >
            <template #prepend><q-icon name="search" /></template>
            <template #append>
              <q-icon
                v-if="filtroTitulo"
                name="close"
                class="cursor-pointer"
                @click="filtroTitulo = ''"
              />
            </template>
          </q-input>
        </div>
      </div>

      <!-- 📋 Tabla -->
      <q-card class="clases-table-card">
        <q-table
          :rows="filteredClases"
          :columns="columns"
          row-key="idclase"
          flat
          bordered
          :loading="loading"
          no-data-label="No hay clases registradas"
          class="clases-table"
        >
          <!-- ⏱ Duración -->
          <template #body-cell-duracion="props">
            <q-td class="text-center">
              {{ props.row.duracion_total || 0 }} min
            </q-td>
          </template>

          <!-- 🟢 Estado -->
          <template #body-cell-estado="props">
            <q-td class="text-center">
              <q-badge
                :color="getEstadoColor(props.row.estado)"
                class="text-white text-weight-bold clases-badge-estado"
              >
                {{ props.row.estado || "N/A" }}
              </q-badge>
            </q-td>
          </template>

          <!-- 🔢 Orden -->
          <template #body-cell-orden="props">
            <q-td class="text-center">
              <div
                class="row items-center justify-center q-gutter-xs clases-orden-cell"
              >
                <span class="orden-num">{{ props.row.orden }}</span>

                <!-- Solo si clase/curso son editables según flujo -->
                <template v-if="isEditable(props.row)">
                  <q-btn
                    v-if="clases.length > 1 && props.row.orden > 1"
                    :disable="loadingOrden"
                    dense
                    flat
                    round
                    size="sm"
                    icon="arrow_upward"
                    color="amber-4"
                    class="orden-btn"
                    @click="cambiarOrden(props.row.idclase, 'up')"
                  />
                  <q-btn
                    v-if="clases.length > 1 && props.row.orden < clases.length"
                    :disable="loadingOrden"
                    dense
                    flat
                    round
                    size="sm"
                    icon="arrow_downward"
                    color="amber-4"
                    class="orden-btn"
                    @click="cambiarOrden(props.row.idclase, 'down')"
                  />
                </template>
              </div>
            </q-td>
          </template>

          <!-- ⚙️ Acciones -->
          <template #body-cell-acciones="props">
            <q-td class="text-center q-gutter-xs clases-actions-cell">
              <!-- ✏️ Editar (mismo criterio de edición que orden) -->
              <q-btn
                v-if="isEditable(props.row)"
                dense
                flat
                round
                icon="edit"
                color="primary"
                class="action-btn"
                @click="goEditClase(props.row.idclase)"
              >
                <q-tooltip>Editar clase</q-tooltip>
              </q-btn>

              <!-- ❌ Eliminar (solo si curso y clase están en borrador/rechazado) -->
              <q-btn
                v-if="canDelete(props.row)"
                dense
                flat
                round
                icon="delete"
                color="negative"
                class="action-btn"
                @click="deleteClase(props.row.idclase)"
              >
                <q-tooltip>Eliminar clase</q-tooltip>
              </q-btn>

              <!-- 🎓 Contenidos (siempre visible; dentro puedes manejar readonly si quieres) -->
              <q-btn
                dense
                flat
                round
                icon="school"
                color="deep-purple-3"
                class="action-btn"
                @click="goContenidos(props.row.idclase)"
              >
                <q-tooltip>Administrar contenidos</q-tooltip>
              </q-btn>

              <!-- 👁 Vista previa -->
              <q-btn
                dense
                flat
                round
                icon="visibility"
                color="teal-4"
                class="action-btn"
                @click="verComoEstudiante(props.row.idclase)"
              >
                <q-tooltip>
                  {{
                    props.row.estado === "rechazado"
                      ? "Ver detalles del curso rechazado"
                      : "Vista previa de la clase"
                  }}
                </q-tooltip>
              </q-btn>
            </q-td>
          </template>
        </q-table>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { api } from "boot/axios";
import { useRoute, useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { useAuthStore } from "src/stores/auth";

const $q = useQuasar();
const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const idcurso = route.params.idcurso;
const idunidad = route.params.idunidad;

const clases = ref([]);
const loading = ref(false);
const loadingOrden = ref(false);
const filtroTitulo = ref("");

// info de curso para flujo de edición
const curso = ref(null);

// roles
const isProfesor = computed(() => auth.isProfessor);
const isAdmin = computed(() => auth.isAdmin);

// 📋 Columnas
const columns = [
  { name: "titulo", label: "Título", field: "titulo", align: "left" },
  {
    name: "duracion",
    label: "Duración",
    field: "duracion_total",
    align: "center",
  },
  { name: "estado", label: "Estado", field: "estado", align: "center" },
  { name: "orden", label: "Orden", field: "orden", align: "center" },
  { name: "acciones", label: "Acciones", align: "center" },
];

// 🔍 Filtro
const filteredClases = computed(() =>
  clases.value.filter((c) =>
    !filtroTitulo.value
      ? true
      : (c.titulo || "")
          .toLowerCase()
          .includes(filtroTitulo.value.toLowerCase())
  )
);

// 🔍 Edición activa del curso (igual que en unidades/cursos)
const edicionActiva = computed(() => {
  if (!curso.value) return null;
  return curso.value.edicion_activa || curso.value.edicionActiva || null;
});

// ✅ ¿Curso editable a nivel estructura (crear/editar/reordenar clases)?
const cursoEditable = computed(() => {
  if (!curso.value) return false;

  const estadoCurso = (curso.value.estado || "").toLowerCase();

  // Si quieres que admin siempre vea controles de edición:
  if (isAdmin.value) return true;

  // Antes de publicar: borrador / rechazado → siempre editable
  if (["borrador", "rechazado"].includes(estadoCurso)) return true;

  // Curso publicado pero con ventana de edición activa
  const e = edicionActiva.value;
  if (
    isProfesor.value &&
    estadoCurso === "publicado" &&
    e &&
    e.estado === "en_edicion"
  ) {
    return true;
  }

  return false;
});

// 🎨 Colores de estado
function getEstadoColor(estado) {
  const e = (estado || "").toLowerCase();
  if (e === "borrador") return "grey-6";
  if (e === "en_revision") return "orange-5";
  if (e === "oferta_enviada") return "blue-5";
  if (e === "pendiente_aceptacion") return "amber-6";
  if (e === "publicado") return "green-5";
  if (e === "rechazado") return "red-5";
  return "grey-7";
}

/**
 * 🧠 ¿Clase editable? (para EDITAR y REORDENAR)
 * Usa el mismo criterio que el backend:
 * - borrador / rechazado → sí
 * - publicado + edicionActiva.en_edicion → sí (para profesor)
 * - otros estados → no
 */
function isEditable(clase) {
  if (!curso.value) return false;

  const estadoCurso = (curso.value.estado || "").toLowerCase();
  const estadoClase = (clase?.estado || "").toLowerCase();

  // Admin: dejamos que pueda editar siempre desde UI
  if (isAdmin.value) return true;

  // Antes de publicar: si curso o clase están en borrador/rechazado
  if (
    ["borrador", "rechazado"].includes(estadoCurso) ||
    ["borrador", "rechazado"].includes(estadoClase)
  ) {
    return true;
  }

  // Curso publicado, pero con edición activa
  const e = edicionActiva.value;
  if (
    isProfesor.value &&
    estadoCurso === "publicado" &&
    e &&
    e.estado === "en_edicion"
  ) {
    return true;
  }

  return false;
}

/**
 * 🧠 ¿Se puede ELIMINAR esta clase?
 * Solo cuando curso y clase estén en borrador/rechazado,
 * para alinearlo con la lógica "simple" de demo y con el backend.
 */
function canDelete(clase) {
  if (!curso.value) return false;
  const estadoCurso = (curso.value.estado || "").toLowerCase();
  const estadoClase = (clase?.estado || "").toLowerCase();

  return (
    ["borrador", "rechazado"].includes(estadoCurso) &&
    ["borrador", "rechazado"].includes(estadoClase)
  );
}

// 📦 Cargar clases y curso
async function loadClases() {
  loading.value = true;
  try {
    const { data } = await api.get(
      `/cursos/${idcurso}/unidades/${idunidad}/clases`
    );
    clases.value = data;

    const cursoResp = await api.get(`/cursos/${idcurso}`);
    curso.value = cursoResp.data;
  } catch (err) {
    console.error("❌ Error cargando clases o curso:", err);
    $q.notify({ type: "negative", message: "Error cargando datos" });
  } finally {
    loading.value = false;
  }
}

// 🔄 Cambiar orden
async function cambiarOrden(idclase, direccion) {
  loadingOrden.value = true;
  try {
    const { data } = await api.patch(
      `/cursos/${idcurso}/unidades/${idunidad}/clases/${idclase}/orden`,
      { direccion }
    );
    clases.value = data.clases;
    $q.notify({ type: "positive", message: "Orden actualizado" });
  } catch (err) {
    console.error("❌ Error cambiando orden:", err);
    $q.notify({ type: "negative", message: "Error cambiando orden" });
  } finally {
    loadingOrden.value = false;
  }
}

// 👁 Vista previa
async function verComoEstudiante(idclase) {
  try {
    const { data } = await api.get(
      `/cursos/${idcurso}/unidades/${idunidad}/clases/${idclase}/contenidos`
    );

    if (data.length > 0) {
      const primerContenido = data[0];
      router.push({
        name: "profesor-contenido-detalle",
        params: {
          idcurso,
          idunidad,
          idclase,
          idcontenido: primerContenido.idcontenido,
        },
      });
    } else {
      $q.notify({
        type: "warning",
        message: "Esta clase aún no tiene contenidos.",
      });
    }
  } catch (err) {
    console.error("❌ Error vista previa:", err);
    $q.notify({ type: "negative", message: "Error cargando vista previa" });
  }
}

// 🧭 Navegación
function goCreateClase() {
  router.push({ name: "clases-create", params: { idcurso, idunidad } });
}
function goEditClase(idclase) {
  router.push({ name: "clases-edit", params: { idcurso, idunidad, idclase } });
}
async function deleteClase(idclase) {
  $q.dialog({
    title: "Confirmar",
    message: "¿Eliminar esta clase?",
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await api.delete(
        `/cursos/${idcurso}/unidades/${idunidad}/clases/${idclase}`
      );
      $q.notify({ type: "positive", message: "Clase eliminada correctamente" });
      await loadClases();
    } catch (err) {
      console.error("❌ Error eliminando clase:", err);
      $q.notify({ type: "negative", message: "Error eliminando clase" });
    }
  });
}
function goContenidos(idclase) {
  router.push({
    name: "contenidos-list",
    params: { idcurso, idunidad, idclase },
  });
}
function goBackUnidades() {
  router.push({ name: "unidades-list", params: { idcurso } });
}

onMounted(() => loadClases());
</script>

<style scoped>
/* 🎨 Fondo dinámico para Clases (distinto al de Unidades) */
.clases-page {
  min-height: 100vh;
  background-color: #0a0f24;
  background-image: radial-gradient(circle at 15% 0%, #202b55 0, #0a0f24 55%);
  position: relative;
  overflow: hidden;
}

/* halos */
.clases-page::before,
.clases-page::after {
  content: "";
  position: fixed;
  width: 460px;
  height: 460px;
  border-radius: 50%;
  filter: blur(12px);
  opacity: 0.35;
  pointer-events: none;
  mix-blend-mode: screen;
  z-index: 0;
}

.clases-page::before {
  top: -120px;
  right: -140px;
  background: radial-gradient(circle, rgba(255, 107, 107, 0.9), transparent);
  animation: claseHaloA 28s ease-in-out infinite alternate;
}

.clases-page::after {
  bottom: -160px;
  left: -120px;
  background: radial-gradient(circle, rgba(88, 185, 255, 0.9), transparent);
  animation: claseHaloB 30s ease-in-out infinite alternate;
}

/* malla suave */
.clases-container::before {
  content: "";
  position: fixed;
  inset: -40%;
  background-image: linear-gradient(
      120deg,
      rgba(255, 255, 255, 0.04) 1px,
      transparent 1px
    ),
    linear-gradient(300deg, rgba(255, 107, 107, 0.04) 1px, transparent 1px);
  background-size: 46px 46px;
  opacity: 0.45;
  pointer-events: none;
  z-index: 0;
  animation: clasesGridDrift 40s linear infinite;
}

/* contenedor principal */
.clases-container {
  position: relative;
  z-index: 2;
  max-width: 1280px;
  margin: 0 auto;
}

/* animaciones fondo */
@keyframes claseHaloA {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(-40px, 20px, 0) scale(1.05);
  }
  100% {
    transform: translate3d(30px, 40px, 0) scale(1.03);
  }
}

@keyframes claseHaloB {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(40px, -20px, 0) scale(1.08);
  }
  100% {
    transform: translate3d(-20px, -40px, 0) scale(1.03);
  }
}

@keyframes clasesGridDrift {
  0% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(-60px, 40px, 0);
  }
  100% {
    transform: translate3d(40px, -60px, 0);
  }
}

/* 🧭 Encabezado */
.clases-header {
  position: relative;
}

/* botones encabezado */
.btn-back {
  border-radius: 999px;
  text-transform: none;
  font-weight: 500;
}

.btn-new {
  border-radius: 999px;
  text-transform: none;
  font-weight: 600;
}

/* título */
.clases-title {
  font-size: 1.7rem;
  font-weight: 700;
  text-align: center;
  background: linear-gradient(135deg, #ecf0f1, #ffb347, #ff6b6b, #b83a2d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 16px rgba(0, 0, 0, 0.6);
}

/* 🔎 filtro */
.clases-filter-row {
  position: relative;
}

.clases-filter {
  max-width: 340px;
}

.clases-filter :deep(.q-field__control) {
  background: rgba(8, 12, 36, 0.94);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
}

.clases-filter :deep(.q-field__native) {
  color: #ecf0f1;
}

.clases-filter :deep(.q-icon) {
  color: #ffb347;
}

/* 📋 card de tabla */
.clases-table-card {
  background: rgba(15, 20, 50, 0.98);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.6);
}

/* tabla */
.clases-table :deep(thead tr) {
  background: rgba(10, 14, 40, 0.92);
}

.clases-table :deep(th) {
  color: #cfd8dc;
  font-weight: 600;
  font-size: 0.9rem;
  text-transform: uppercase;
}

.clases-table :deep(td) {
  color: #eceff1;
  border-color: rgba(255, 255, 255, 0.05);
}

/* zebra rows */
.clases-table :deep(tbody tr:nth-child(odd)) {
  background: rgba(20, 26, 60, 0.95);
}

.clases-table :deep(tbody tr:nth-child(even)) {
  background: rgba(15, 20, 50, 0.95);
}

/* hover */
.clases-table :deep(tbody tr:hover) {
  background: rgba(42, 53, 105, 0.95);
}

/* badge estado redondeado */
.clases-badge-estado {
  border-radius: 999px;
  padding: 4px 10px;
}

/* orden */
.clases-orden-cell .orden-num {
  font-weight: 600;
  color: #ffcc80;
}

.orden-btn :deep(.q-icon) {
  text-shadow: 0 0 6px rgba(255, 193, 7, 0.6);
}

/* acciones */
.clases-actions-cell {
  white-space: nowrap;
}

.action-btn :deep(.q-icon) {
  text-shadow: 0 0 6px rgba(0, 0, 0, 0.7);
}

/* responsive */
@media (max-width: 768px) {
  .clases-title {
    font-size: 1.4rem;
  }

  .clases-table-card {
    border-radius: 14px;
  }
}
</style>

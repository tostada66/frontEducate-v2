<template>
  <q-page class="unidades-page q-pa-md">
    <div class="unidades-container">
      <!-- 🧭 Encabezado -->
      <div class="row items-center q-mb-md unidades-header">
        <q-btn
          color="secondary"
          label="Volver a cursos"
          icon="arrow_back"
          class="btn-back"
          @click="goCursos"
        />

        <q-space />

        <div class="unidades-title">Unidades del Curso</div>

        <q-space />

        <div class="row items-center q-gutter-sm">
          <!-- ➕ Nueva Unidad (curso editable: borrador/rechazado o en ventana de edición) -->
          <q-btn
            v-if="cursoEditable"
            color="primary"
            icon="add"
            label="Nueva Unidad"
            class="btn-new"
            @click="goCreateUnidad"
          />
        </div>
      </div>

      <!-- 🔎 Filtro -->
      <div class="row q-col-gutter-md q-mb-md unidades-filter-row">
        <div class="col-12 col-md-4">
          <q-input
            v-model="filtroTitulo"
            outlined
            dense
            debounce="300"
            placeholder="Buscar por título"
            class="unidades-filter"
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
      <q-card class="unidades-table-card">
        <q-table
          :rows="filteredUnidades"
          :columns="columns"
          row-key="idunidad"
          flat
          bordered
          :loading="loading"
          no-data-label="No hay unidades registradas"
          class="unidades-table"
        >
          <!-- 📸 Imagen -->
          <template #body-cell-foto="props">
            <q-td class="text-center">
              <q-avatar square size="42px" class="unidad-avatar">
                <img
                  :src="
                    props.row.imagen_url ||
                    'https://via.placeholder.com/80x80?text=Unidad'
                  "
                  alt="unidad"
                />
              </q-avatar>
            </q-td>
          </template>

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
                :color="getEstadoColor(props.row.estado || curso?.estado)"
                class="text-white text-weight-bold unidad-badge-estado"
              >
                {{ props.row.estado || curso?.estado || "N/A" }}
              </q-badge>
            </q-td>
          </template>

          <!-- ⚙️ Acciones -->
          <template #body-cell-acciones="props">
            <q-td class="text-center q-gutter-xs unidad-actions-cell">
              <!-- ✏️ Editar unidad (solo editable según flujo) -->
              <q-btn
                v-if="isEditable(props.row)"
                dense
                flat
                round
                icon="edit"
                color="primary"
                @click="editUnidad(props.row.idunidad)"
              >
                <q-tooltip>Editar unidad</q-tooltip>
              </q-btn>

              <!-- ❌ Eliminar (solo cuando el curso/unidad está en borrador o rechazado) -->
              <q-btn
                v-if="canDelete(props.row)"
                dense
                flat
                round
                icon="delete"
                color="negative"
                @click="deleteUnidad(props.row)"
              >
                <q-tooltip>Eliminar unidad</q-tooltip>
              </q-btn>

              <!-- 🎓 Clases (siempre visible) -->
              <q-btn
                dense
                flat
                round
                icon="school"
                color="secondary"
                @click="goClases(props.row.idunidad)"
              >
                <q-tooltip>Ver clases</q-tooltip>
              </q-btn>

              <!-- 🎮 Control de juegos (editable → gestionar, si no → solo ver / readonly) -->
              <q-btn
                dense
                flat
                round
                icon="videogame_asset"
                :color="isEditable(props.row) ? 'purple' : 'grey'"
                @click="goJuegosUnidad(props.row)"
              >
                <q-tooltip>
                  {{
                    isEditable(props.row) ? "Gestionar juegos" : "Ver juegos"
                  }}
                </q-tooltip>
              </q-btn>

              <!-- 🧩 Examen (dejamos igual por ahora, sin flujo de edición pro) -->
              <q-btn
                dense
                flat
                round
                icon="quiz"
                :color="props.row.examen ? 'purple' : 'grey'"
                @click="goExamen(props.row)"
              >
                <q-tooltip>
                  {{
                    props.row.examen ? "Ver examen existente" : "Crear examen"
                  }}
                </q-tooltip>
              </q-btn>

              <!-- 👁 Vista previa (siempre visible) -->
              <q-btn
                dense
                flat
                round
                icon="visibility"
                color="teal"
                @click="verComoEstudiante(props.row.idunidad)"
              >
                <q-tooltip>Vista previa</q-tooltip>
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
const curso = ref(null);
const unidades = ref([]);
const loading = ref(false);
const filtroTitulo = ref("");

// Roles
const isProfesor = computed(() => auth.isProfessor);
const isAdmin = computed(() => auth.isAdmin);

// 📊 Columnas
const columns = [
  { name: "foto", label: "Unidad", align: "center" },
  { name: "titulo", label: "Título", field: "titulo", align: "left" },
  {
    name: "descripcion",
    label: "Descripción",
    field: "descripcion",
    align: "left",
  },
  {
    name: "duracion",
    label: "Duración",
    field: "duracion_total",
    align: "center",
  },
  { name: "estado", label: "Estado", field: "estado", align: "center" },
  { name: "acciones", label: "Acciones", align: "center" },
];

// 🔎 Filtro
const filteredUnidades = computed(() =>
  unidades.value.filter((u) =>
    !filtroTitulo.value
      ? true
      : (u.titulo || "")
          .toLowerCase()
          .includes(filtroTitulo.value.toLowerCase())
  )
);

// 🔍 Edición activa del curso (misma idea que en curso-detalle)
const edicionActiva = computed(() => {
  if (!curso.value) return null;
  return curso.value.edicion_activa || curso.value.edicionActiva || null;
});

// ✅ ¿Curso editable para el profe? (borrador/rechazado o publicado + en_edicion)
// Admin: lo dejamos siempre editable aquí.
const cursoEditable = computed(() => {
  if (!curso.value) return false;

  const estadoCurso = curso.value.estado;

  // Admin puede gestionar siempre desde esta vista
  if (isAdmin.value) return true;

  // Profesor: estados normales
  if (["borrador", "rechazado"].includes(estadoCurso)) return true;

  // Profesor: curso publicado pero con ventana de edición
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

// 📂 Cargar curso
async function loadCurso() {
  try {
    const { data } = await api.get(`/cursos/${idcurso}`);
    curso.value = data;
  } catch (err) {
    console.error("❌ Error cargando curso:", err);
  }
}

// 📂 Cargar unidades
async function loadUnidades() {
  loading.value = true;
  try {
    const { data } = await api.get(`/cursos/${idcurso}/unidades`);

    for (const unidad of data) {
      try {
        const res = await api.get(`/examenes/by-unidad/${unidad.idunidad}`);
        unidad.examen = res.data || null;
      } catch {
        unidad.examen = null;
      }
    }

    unidades.value = data;
  } catch (err) {
    console.error("❌ Error cargando unidades:", err);
    $q.notify({ type: "negative", message: "Error cargando unidades" });
  } finally {
    loading.value = false;
  }
}

// ✅ Helper: ¿unidad editable? (para editar/juegos)
function isEditable(unidad) {
  if (isAdmin.value) return true; // admin siempre puede editar

  if (!curso.value) return false;

  const estadoUnidad = unidad?.estado ?? curso.value.estado;

  // estados normales donde el profe siempre pudo editar
  if (["borrador", "rechazado"].includes(estadoUnidad)) return true;

  // curso publicado pero en ventana de edición activa
  const e = edicionActiva.value;
  if (
    isProfesor.value &&
    curso.value.estado === "publicado" &&
    e &&
    e.estado === "en_edicion"
  ) {
    return true;
  }

  return false;
}

// ✅ Helper: ¿se puede ELIMINAR la unidad?
// 👉 Solo cuando el curso y la unidad están en borrador/rechazado.
// 👉 En flujo de edición de curso publicado, NO se muestra el botón.
function canDelete(unidad) {
  if (!curso.value) return false;

  const estadoCurso = curso.value.estado;
  const estadoUnidad = unidad?.estado ?? estadoCurso;

  // Solo antes de publicar: borrador o rechazado
  return (
    ["borrador", "rechazado"].includes(estadoCurso) &&
    ["borrador", "rechazado"].includes(estadoUnidad)
  );
}

// 🧭 Navegación
function goCreateUnidad() {
  router.push({ name: "unidad-create", params: { idcurso } });
}

function editUnidad(idunidad) {
  router.push({ name: "unidad-edit", params: { idcurso, idunidad } });
}

async function deleteUnidad(unidad) {
  $q.dialog({
    title: "Eliminar unidad",
    message: `¿Seguro que deseas eliminar la unidad "${unidad.titulo}"? Esta acción no se puede deshacer.`,
    cancel: true,
    persistent: true,
    ok: { color: "negative", label: "Eliminar" },
    cancelLabel: "Cancelar",
  }).onOk(async () => {
    try {
      await api.delete(`/cursos/${idcurso}/unidades/${unidad.idunidad}`);
      $q.notify({ type: "positive", message: "Unidad eliminada" });
      await loadUnidades();
    } catch (e) {
      console.error(e);
      $q.notify({ type: "negative", message: "No se pudo eliminar la unidad" });
    }
  });
}

function goClases(idunidad) {
  router.push({ name: "clases-list", params: { idcurso, idunidad } });
}

function goCursos() {
  router.push({ name: "cursos-list" });
}

// 🎮 Juegos por unidad → readonly si no es editable según flujo
function goJuegosUnidad(unidad) {
  const readonly = !isEditable(unidad);

  router.push({
    name: "juegos-unidad",
    params: { idcurso, idunidad: unidad.idunidad },
    query: readonly ? { readonly: "1" } : {},
  });
}

function verComoEstudiante(idunidad) {
  router.push({
    name: "profesor-unidad-detalle",
    params: { idcurso, idunidad },
  });
}

// 🧩 Crear o ver examen (dejamos igual, sin flujo de borrador por ahora)
function goExamen(unidad) {
  if (!unidad.examen || !unidad.examen.idexamen) {
    router.push({
      name: "examen-create",
      params: { idcurso, idunidad: unidad.idunidad },
    });
  } else {
    router.push({
      name: "examen-edit",
      params: {
        idcurso,
        idunidad: unidad.idunidad,
        idexamen: unidad.examen.idexamen,
      },
    });
  }
}

// 🎨 Estado → color
function getEstadoColor(estado) {
  switch (estado) {
    case "borrador":
      return "grey";
    case "en_revision":
      return "orange";
    case "pendiente_aceptacion":
      return "blue";
    case "publicado":
      return "green";
    case "rechazado":
      return "red";
    default:
      return "grey-6";
  }
}

onMounted(() => {
  loadCurso();
  loadUnidades();
});
</script>

<style scoped>
/* 🎨 Fondo dinámico distinto (órbitas + diagonales) */
.unidades-page {
  min-height: 100vh;
  background-color: #0c1026;
  background-image: radial-gradient(circle at 10% 10%, #1b2145 0, #0c1026 55%);
  position: relative;
  overflow: hidden;
}

/* Círculos en órbita */
.unidades-page::before,
.unidades-page::after {
  content: "";
  position: fixed;
  width: 520px;
  height: 520px;
  border-radius: 50%;
  opacity: 0.25;
  pointer-events: none;
  z-index: 0;
  filter: blur(10px);
}

.unidades-page::before {
  top: -160px;
  left: -120px;
  background: radial-gradient(circle, rgba(255, 107, 107, 0.9), transparent);
  animation: orbitA 26s ease-in-out infinite alternate;
}

.unidades-page::after {
  bottom: -180px;
  right: -140px;
  background: radial-gradient(circle, rgba(88, 185, 255, 0.9), transparent);
  animation: orbitB 32s ease-in-out infinite alternate;
}

/* Malla diagonal animada */
.unidades-page::marker {
  /* hack para evitar warnings, no se usa realmente */
}

.unidades-page::before,
.unidades-page::after {
  mix-blend-mode: screen;
}

.unidades-page::backdrop {
  /* nada, placeholder */
}

/* Capa de líneas diagonales animadas */
.unidades-page::selection {
  /* también placeholder :) */
}

.unidades-page > .unidades-container::before {
  content: "";
  position: fixed;
  inset: -40%;
  background-image: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.045) 1px,
      transparent 1px
    ),
    linear-gradient(315deg, rgba(255, 107, 107, 0.055) 1px, transparent 1px);
  background-size: 42px 42px;
  opacity: 0.45;
  pointer-events: none;
  z-index: 0;
  animation: gridDrift 35s linear infinite;
}

/* Contenedor principal para que el contenido se vea encima de las capas */
.unidades-container {
  position: relative;
  z-index: 2;
  max-width: 1280px;
  margin: 0 auto;
}

/* Animaciones */
@keyframes orbitA {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(50px, 20px, 0) scale(1.05);
  }
  100% {
    transform: translate3d(0, 60px, 0) scale(1.02);
  }
}

@keyframes orbitB {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(-40px, -40px, 0) scale(1.08);
  }
  100% {
    transform: translate3d(30px, -10px, 0) scale(1.03);
  }
}

@keyframes gridDrift {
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
.unidades-header {
  position: relative;
}

/* Botón volver */
.btn-back {
  border-radius: 999px;
  text-transform: none;
  font-weight: 500;
}

/* Botón nueva unidad */
.btn-new {
  border-radius: 999px;
  text-transform: none;
  font-weight: 600;
}

/* Título */
.unidades-title {
  font-size: 1.7rem;
  font-weight: 700;
  text-align: center;
  background: linear-gradient(135deg, #ecf0f1, #ffb347, #ff6b6b, #b83a2d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 16px rgba(0, 0, 0, 0.6);
}

/* 🔎 Filtro */
.unidades-filter-row {
  position: relative;
}

.unidades-filter {
  max-width: 340px;
}

/* Pulimos el input con :deep */
.unidades-filter :deep(.q-field__control) {
  background: rgba(9, 14, 40, 0.9);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(10px);
}

.unidades-filter :deep(.q-field__native) {
  color: #ecf0f1;
}

.unidades-filter :deep(.q-icon) {
  color: #ffb347;
}

/* 📋 Card que envuelve la tabla */
.unidades-table-card {
  background: rgba(15, 20, 50, 0.98);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.6);
}

/* Tabla */
.unidades-table :deep(.q-table__title) {
  color: #ecf0f1;
}

.unidades-table :deep(thead tr) {
  background: rgba(10, 14, 40, 0.9);
}

.unidades-table :deep(th) {
  color: #cfd8dc;
  font-weight: 600;
  font-size: 0.9rem;
  text-transform: uppercase;
}

.unidades-table :deep(td) {
  color: #eceff1;
  border-color: rgba(255, 255, 255, 0.04);
}

/* Alternamos filas sutilmente */
.unidades-table :deep(tbody tr:nth-child(odd)) {
  background: rgba(20, 26, 60, 0.9);
}

.unidades-table :deep(tbody tr:nth-child(even)) {
  background: rgba(15, 20, 50, 0.9);
}

/* Hover fila */
.unidades-table :deep(tbody tr:hover) {
  background: rgba(42, 53, 105, 0.9);
}

/* Avatar de unidad */
.unidad-avatar img {
  object-fit: cover;
}

/* Badge estado */
.unidad-badge-estado {
  border-radius: 999px;
  padding: 4px 10px;
}

/* Celda de acciones */
.unidad-actions-cell {
  white-space: nowrap;
}

/* Responsive */
@media (max-width: 768px) {
  .unidades-title {
    font-size: 1.4rem;
  }

  .unidades-table-card {
    border-radius: 14px;
  }
}
</style>

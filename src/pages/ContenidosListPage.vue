<template>
  <q-page class="contenidos-page q-pa-md">
    <div class="contenidos-container">
      <!-- 🧭 Encabezado -->
      <div class="row items-center q-mb-md contenidos-header">
        <q-btn
          color="secondary"
          label="Volver a Clases"
          icon="arrow_back"
          class="btn-back"
          @click="goBackClases"
        />

        <q-space />

        <div class="contenidos-title">Contenidos de la Clase</div>

        <q-space />

        <!-- ➕ Solo si curso editable -->
        <q-btn
          v-if="isEditable(curso?.estado)"
          color="primary"
          icon="add"
          label="Nuevo Contenido"
          class="btn-new"
          @click="goCreateContenido"
        />
      </div>

      <!-- 🔍 Filtro -->
      <div class="row q-col-gutter-md q-mb-md contenidos-filter-row">
        <div class="col-12 col-md-4">
          <q-input
            v-model="filtroTitulo"
            outlined
            dense
            debounce="300"
            placeholder="Buscar por título"
            class="contenidos-filter"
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
      <q-card class="contenidos-table-card">
        <q-table
          :rows="filteredContenidos"
          :columns="columns"
          row-key="idcontenido"
          flat
          bordered
          :loading="loading"
          no-data-label="No hay contenidos registrados"
          class="contenidos-table"
        >
          <!-- 🎞️ Tipo -->
          <template #body-cell-tipo="props">
            <q-td>
              <q-chip
                v-if="normalizeTipo(props.row.tipo) === 'imagen'"
                color="purple-6"
                text-color="white"
                icon="image"
                dense
              >
                Imagen
              </q-chip>

              <q-chip
                v-else-if="normalizeTipo(props.row.tipo) === 'documento'"
                color="blue-6"
                text-color="white"
                icon="description"
                dense
              >
                Documento
              </q-chip>

              <q-chip
                v-else-if="normalizeTipo(props.row.tipo) === 'video'"
                color="red-6"
                text-color="white"
                icon="play_circle"
                dense
              >
                Video
              </q-chip>

              <q-chip
                v-else
                color="grey-6"
                text-color="white"
                icon="help"
                dense
              >
                Otro
              </q-chip>
            </q-td>
          </template>

          <!-- 🔢 Orden -->
          <template #body-cell-orden="props">
            <q-td class="text-center">
              <div
                class="row items-center justify-center q-gutter-xs contenidos-orden-cell"
              >
                <span class="orden-num">{{ props.row.orden }}</span>
                <template v-if="isEditable(curso?.estado)">
                  <q-btn
                    v-if="contenidos.length > 1 && props.row.orden > 1"
                    :disable="loadingOrden"
                    dense
                    flat
                    round
                    size="sm"
                    icon="arrow_upward"
                    color="amber-4"
                    class="orden-btn"
                    @click="cambiarOrden(props.row.idcontenido, 'up')"
                  />
                  <q-btn
                    v-if="
                      contenidos.length > 1 &&
                      props.row.orden < contenidos.length
                    "
                    :disable="loadingOrden"
                    dense
                    flat
                    round
                    size="sm"
                    icon="arrow_downward"
                    color="amber-4"
                    class="orden-btn"
                    @click="cambiarOrden(props.row.idcontenido, 'down')"
                  />
                </template>
              </div>
            </q-td>
          </template>

          <!-- ⚙️ Acciones -->
          <template #body-cell-acciones="props">
            <q-td class="text-center q-gutter-xs contenidos-actions-cell">
              <!-- ✏️ Editar (permitido cuando el curso es editable) -->
              <q-btn
                v-if="isEditable(curso?.estado)"
                dense
                flat
                round
                icon="edit"
                color="primary"
                class="action-btn"
                @click="goEditContenido(props.row.idcontenido)"
              >
                <q-tooltip>Editar</q-tooltip>
              </q-btn>

              <!-- 🗑 Eliminar (con regla especial para video en publicado) -->
              <q-btn
                v-if="canDelete(curso?.estado, props.row)"
                dense
                flat
                round
                icon="delete"
                color="negative"
                class="action-btn"
                @click="deleteContenido(props.row.idcontenido)"
              >
                <q-tooltip>Eliminar</q-tooltip>
              </q-btn>

              <!-- 👁 Ver contenido -->
              <q-btn
                dense
                flat
                round
                icon="visibility"
                color="teal-4"
                class="action-btn"
                @click="verContenido(props.row)"
              >
                <q-tooltip>
                  {{
                    curso?.estado === "rechazado"
                      ? "Ver detalles del curso rechazado"
                      : "Vista previa del contenido"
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

const $q = useQuasar();
const route = useRoute();
const router = useRouter();

const idcurso = route.params.idcurso;
const idunidad = route.params.idunidad;
const idclase = route.params.idclase;

const curso = ref(null);
const contenidos = ref([]);
const loading = ref(false);
const loadingOrden = ref(false);
const filtroTitulo = ref("");

// 🧩 Columnas
const columns = [
  { name: "titulo", label: "Título", field: "titulo", align: "left" },
  { name: "tipo", label: "Tipo", field: "tipo", align: "left" },
  { name: "orden", label: "Orden", field: "orden", align: "center" },
  { name: "estado", label: "Estado", field: "estado", align: "center" },
  { name: "acciones", label: "Acciones", align: "center" },
];

// 🎯 Normalizar tipo
function normalizeTipo(tipo) {
  if (!tipo) return "otro";
  const t = tipo.toLowerCase();
  if (["imagen", "image", "png", "jpg", "jpeg", "webp"].includes(t))
    return "imagen";
  if (["video", "mp4", "avi", "mov", "mkv"].includes(t)) return "video";
  if (
    [
      "documento",
      "pdf",
      "word",
      "doc",
      "docx",
      "ppt",
      "pptx",
      "xls",
      "xlsx",
    ].includes(t)
  )
    return "documento";
  return "otro";
}

// 🔍 Filtrar
const filteredContenidos = computed(() =>
  contenidos.value.filter((c) =>
    !filtroTitulo.value
      ? true
      : (c.titulo || "")
          .toLowerCase()
          .includes(filtroTitulo.value.toLowerCase())
  )
);

// ✅ Curso editable (coincide con backend)
//   Permitido: borrador, rechazado, publicado
//   Bloqueado: en_revision, oferta_enviada, pendiente_aceptacion
function isEditable(estadoCurso) {
  const e = (estadoCurso || "").toLowerCase();
  const bloqueados = ["en_revision", "oferta_enviada", "pendiente_aceptacion"];
  return !bloqueados.includes(e);
}

// ❌ Regla especial delete:
// - Si curso está publicado y el contenido es video => no se puede borrar
// - En estados bloqueados no se puede borrar nada
function canDelete(estadoCurso, contenido) {
  const e = (estadoCurso || "").toLowerCase();
  const bloqueados = ["en_revision", "oferta_enviada", "pendiente_aceptacion"];
  if (bloqueados.includes(e)) return false;

  const tipoNorm = normalizeTipo(contenido.tipo);
  if (e === "publicado" && tipoNorm === "video") {
    return false;
  }
  return true;
}

// 📦 Cargar curso y contenidos
async function loadCurso() {
  try {
    const { data } = await api.get(`/cursos/${idcurso}`);
    curso.value = data;
  } catch (err) {
    console.error("❌ Error cargando curso:", err);
  }
}

async function loadContenidos() {
  loading.value = true;
  try {
    const { data } = await api.get(
      `/cursos/${idcurso}/unidades/${idunidad}/clases/${idclase}/contenidos`
    );
    contenidos.value = data;
  } catch (err) {
    $q.notify({ type: "negative", message: "Error cargando contenidos" });
    console.error(err);
  } finally {
    loading.value = false;
  }
}

// ➕ Crear
function goCreateContenido() {
  router.push({
    name: "contenidos-create",
    params: { idcurso, idunidad, idclase },
  });
}

// ✏️ Editar
function goEditContenido(idcontenido) {
  router.push({
    name: "contenidos-edit",
    params: { idcurso, idunidad, idclase, idcontenido },
  });
}

// ❌ Eliminar
async function deleteContenido(idcontenido) {
  $q.dialog({
    title: "Confirmar",
    message: "¿Eliminar este contenido?",
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await api.delete(
        `/cursos/${idcurso}/unidades/${idunidad}/clases/${idclase}/contenidos/${idcontenido}`
      );
      $q.notify({
        type: "positive",
        message: "Contenido eliminado correctamente",
      });
      await loadContenidos();
    } catch (err) {
      console.error("❌ Error eliminando contenido:", err);
      $q.notify({
        type: "negative",
        message: err.response?.data?.message || "Error eliminando contenido",
      });
    }
  });
}

// 🔄 Cambiar orden
async function cambiarOrden(idcontenido, direccion) {
  loadingOrden.value = true;
  try {
    const { data } = await api.patch(
      `/cursos/${idcurso}/unidades/${idunidad}/clases/${idclase}/contenidos/${idcontenido}/orden`,
      { direccion }
    );
    contenidos.value = data.contenidos;
    $q.notify({ type: "positive", message: "Orden actualizado" });
  } catch (err) {
    console.error("❌ Error cambiando orden:", err);
    $q.notify({ type: "negative", message: "Error cambiando orden" });
  } finally {
    loadingOrden.value = false;
  }
}

// 👁 Ver contenido
function verContenido(contenido) {
  const tipo = normalizeTipo(contenido.tipo);

  if (tipo === "video") {
    router.push({
      name: "profesor-contenido-detalle",
      params: {
        idcurso,
        idunidad,
        idclase,
        idcontenido: contenido.idcontenido,
      },
    });
  } else if (["imagen", "documento"].includes(tipo)) {
    router.push({
      name: "profesor-contenido-docs",
      params: {
        idcurso,
        idunidad,
        idclase,
        idcontenido: contenido.idcontenido,
      },
    });
  } else {
    $q.notify({
      type: "warning",
      message: "Tipo de contenido no soportado para vista previa.",
    });
  }
}

// 🔙 Volver
function goBackClases() {
  router.push({ name: "clases-list", params: { idcurso, idunidad } });
}

// 🚀 Montaje
onMounted(() => {
  loadCurso();
  loadContenidos();
});
</script>

<style scoped>
/* 🌌 Fondo dinámico para Contenidos (otro patrón) */
.contenidos-page {
  min-height: 100vh;
  background-color: #050814;
  background-image: radial-gradient(circle at 10% 0%, #20274f 0, #050814 55%);
  position: relative;
  overflow: hidden;
}

/* halos */
.contenidos-page::before,
.contenidos-page::after {
  content: "";
  position: fixed;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  filter: blur(14px);
  opacity: 0.35;
  pointer-events: none;
  mix-blend-mode: screen;
  z-index: 0;
}

.contenidos-page::before {
  top: -110px;
  left: -130px;
  background: radial-gradient(circle, rgba(255, 107, 107, 0.9), transparent);
  animation: contHaloA 26s ease-in-out infinite alternate;
}

.contenidos-page::after {
  bottom: -130px;
  right: -140px;
  background: radial-gradient(circle, rgba(76, 175, 250, 0.9), transparent);
  animation: contHaloB 30s ease-in-out infinite alternate;
}

/* malla suave */
.contenidos-container::before {
  content: "";
  position: fixed;
  inset: -40%;
  background-image: linear-gradient(
      120deg,
      rgba(255, 255, 255, 0.03) 1px,
      transparent 1px
    ),
    linear-gradient(300deg, rgba(255, 180, 120, 0.04) 1px, transparent 1px);
  background-size: 52px 52px;
  opacity: 0.45;
  pointer-events: none;
  z-index: 0;
  animation: contenidosGridDrift 42s linear infinite;
}

/* contenedor */
.contenidos-container {
  position: relative;
  z-index: 2;
  max-width: 1280px;
  margin: 0 auto;
}

/* animaciones fondo */
@keyframes contHaloA {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(35px, 25px, 0) scale(1.05);
  }
  100% {
    transform: translate3d(-25px, 40px, 0) scale(1.02);
  }
}

@keyframes contHaloB {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(-40px, -20px, 0) scale(1.07);
  }
  100% {
    transform: translate3d(25px, -35px, 0) scale(1.03);
  }
}

@keyframes contenidosGridDrift {
  0% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(-60px, 30px, 0);
  }
  100% {
    transform: translate3d(40px, -50px, 0);
  }
}

/* 🧭 Encabezado */
.contenidos-header {
  position: relative;
}

/* botones encabezado */
.btn-back,
.btn-new {
  border-radius: 999px;
  text-transform: none;
  font-weight: 500;
}

/* título */
.contenidos-title {
  font-size: 1.7rem;
  font-weight: 700;
  text-align: center;
  background: linear-gradient(135deg, #ecf0f1, #ffb347, #ff6b6b, #b83a2d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 16px rgba(0, 0, 0, 0.7);
}

/* 🔍 filtro */
.contenidos-filter-row {
  position: relative;
}

.contenidos-filter {
  max-width: 340px;
}

.contenidos-filter :deep(.q-field__control) {
  background: rgba(10, 14, 40, 0.95);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(10px);
}

.contenidos-filter :deep(.q-field__native) {
  color: #ecf0f1;
}

.contenidos-filter :deep(.q-icon) {
  color: #ffb347;
}

/* 📋 card de tabla */
.contenidos-table-card {
  background: rgba(12, 16, 46, 0.98);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.6);
}

/* tabla */
.contenidos-table :deep(thead tr) {
  background: rgba(8, 12, 36, 0.96);
}

.contenidos-table :deep(th) {
  color: #cfd8dc;
  font-weight: 600;
  font-size: 0.9rem;
  text-transform: uppercase;
}

.contenidos-table :deep(td) {
  color: #eceff1;
  border-color: rgba(255, 255, 255, 0.05);
}

/* zebra rows */
.contenidos-table :deep(tbody tr:nth-child(odd)) {
  background: rgba(20, 25, 65, 0.96);
}

.contenidos-table :deep(tbody tr:nth-child(even)) {
  background: rgba(15, 20, 50, 0.96);
}

/* hover */
.contenidos-table :deep(tbody tr:hover) {
  background: rgba(39, 49, 103, 0.98);
}

/* orden */
.contenidos-orden-cell .orden-num {
  font-weight: 600;
  color: #ffcc80;
}

.orden-btn :deep(.q-icon) {
  text-shadow: 0 0 6px rgba(255, 193, 7, 0.6);
}

/* acciones */
.contenidos-actions-cell {
  white-space: nowrap;
}

.action-btn :deep(.q-icon) {
  text-shadow: 0 0 6px rgba(0, 0, 0, 0.7);
}

/* 💊 chips tipo */
.contenidos-table :deep(.q-chip) {
  border-radius: 999px;
  font-weight: 500;
}

/* responsive */
@media (max-width: 768px) {
  .contenidos-title {
    font-size: 1.4rem;
  }

  .contenidos-table-card {
    border-radius: 14px;
  }
}
</style>

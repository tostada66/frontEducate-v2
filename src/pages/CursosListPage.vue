<template>
  <q-page class="cursos-page q-pa-lg">
    <!-- 🌌 Fondo animado tipo dashboard -->
    <div class="dashboard-animated-bg">
      <div class="oval oval-1"></div>
      <div class="oval oval-2"></div>
      <div class="oval oval-3"></div>
      <div class="oval oval-4"></div>
      <div class="oval oval-5"></div>
    </div>

    <div class="cursos-content">
      <!-- 🔹 Encabezado -->
      <div class="row items-center q-mb-md encabezado-cursos">
        <q-btn
          color="secondary"
          icon="arrow_back"
          label="Volver al dashboard"
          class="btn-volver"
          @click="goDashboard"
        />

        <q-space />

        <div class="titulo-gestion">
          {{ auth.isAdmin ? "Gestión de Cursos" : "Mis Cursos" }}
        </div>

        <q-space />

        <div class="row items-center q-gutter-sm">
          <!-- ✅ Excel para ambos -->
          <q-btn
            color="green-5"
            glossy
            icon="file_download"
            label="Exportar Excel"
            class="btn-excel"
            @click="exportToExcel"
          />

          <!-- Solo profesor puede crear -->
          <q-btn
            v-if="auth.isProfessor"
            color="primary"
            icon="add"
            label="Nuevo curso"
            class="btn-nuevo"
            @click="$router.push({ name: 'cursos-create' })"
          />
        </div>
      </div>

      <!-- 🔘 Selector de vista centrado -->
      <div class="row justify-center q-mb-xl toggle-wrapper">
        <q-btn-toggle
          v-model="modoVista"
          :options="[
            { label: 'Catálogo', value: 'catalogo' },
            { label: 'Tabla', value: 'tabla' },
          ]"
          class="toggle-vista"
          rounded
          unelevated
          glossy
        />
      </div>

      <!-- 🔹 Filtros -->
      <q-card flat class="q-pa-md q-mb-xl bg-filtros">
        <div class="row q-col-gutter-md">
          <!-- Nombre -->
          <div class="col-12 col-md-3">
            <div class="filtro-label">Buscar</div>
            <q-input
              v-model="filtros.nombre"
              outlined
              dense
              debounce="300"
              placeholder="Buscar por nombre"
              class="campo-filtro"
            />
          </div>

          <!-- Categoría -->
          <div class="col-12 col-md-3">
            <div class="filtro-label">Categoría</div>
            <q-select
              v-model="filtros.categoria"
              :options="categoriasOptions"
              option-label="nombre"
              option-value="idcategoria"
              emit-value
              map-options
              outlined
              dense
              placeholder="Todas las categorías"
              class="campo-filtro"
              clearable
              :loading="loadingCategorias"
            />
          </div>

          <!-- Nivel -->
          <div class="col-12 col-md-3">
            <div class="filtro-label">Nivel</div>
            <q-select
              v-model="filtros.nivel"
              :options="niveles"
              outlined
              dense
              placeholder="Todos los niveles"
              class="campo-filtro"
              clearable
            />
          </div>

          <!-- Estado -->
          <div class="col-12 col-md-3">
            <div class="filtro-label">Estado</div>
            <q-select
              v-model="filtros.estado"
              :options="estados"
              outlined
              dense
              placeholder="Todos los estados"
              class="campo-filtro"
              clearable
            />
          </div>
        </div>
      </q-card>

      <!-- 🖼️ VISTA CATÁLOGO -->
      <div v-if="modoVista === 'catalogo'">
        <div class="row q-col-gutter-lg q-mt-md">
          <div
            v-for="curso in filteredCursos"
            :key="curso.idcurso"
            class="col-12 col-md-6 col-lg-4"
          >
            <q-card class="curso-card shadow-4">
              <div class="curso-img-container">
                <img
                  :src="
                    curso.imagen_url ||
                    'https://via.placeholder.com/400x250?text=Curso'
                  "
                  class="curso-img"
                  alt="imagen curso"
                />
                <div class="curso-overlay">
                  <div class="curso-titulo">Curso: {{ curso.nombre }}</div>
                </div>
              </div>

              <q-card-section>
                <div class="detalle-linea">
                  <span class="detalle-label">Categoría:</span>
                  <span class="detalle-value">
                    {{ curso.categoria_nombre || "Sin categoría" }}
                  </span>
                </div>

                <div class="detalle-linea">
                  <span class="detalle-label">Nivel:</span>
                  <span class="detalle-value">
                    {{ curso.nivel || "General" }}
                  </span>
                </div>

                <div class="detalle-linea">
                  <span class="detalle-label">Duración:</span>
                  <span class="detalle-value">
                    {{
                      curso.duracion_total
                        ? formatearDuracion(curso.duracion_total)
                        : curso.duracion_estimada
                        ? formatearDuracion(curso.duracion_estimada * 60)
                        : "No definida"
                    }}
                  </span>
                </div>

                <div
                  v-if="auth.isAdmin && curso.profesor?.usuario"
                  class="detalle-linea"
                >
                  <span class="detalle-label">Profesor:</span>
                  <span class="detalle-value">
                    {{ curso.profesor.usuario.nombres }}
                    {{ curso.profesor.usuario.apellidos }}
                  </span>
                </div>

                <div class="detalle-linea">
                  <span class="detalle-label">Estado:</span>
                  <q-badge
                    :color="getEstadoColor(curso.estado)"
                    class="text-white text-weight-bold q-ml-xs"
                  >
                    {{ curso.estado }}
                  </q-badge>
                </div>
              </q-card-section>

              <q-card-actions align="center" class="acciones-card">
                <q-btn
                  class="btn-card-secundario"
                  label="UNIDADES"
                  @click="goUnidades(curso.idcurso)"
                />
                <q-btn
                  class="btn-card-principal"
                  label="VER CURSO"
                  @click="verComoEstudiante(curso.idcurso)"
                />
              </q-card-actions>
            </q-card>
          </div>
        </div>
      </div>

      <!-- 📋 VISTA TABLA -->
      <div v-else>
        <q-table
          :rows="filteredCursos"
          :columns="columns"
          row-key="idcurso"
          flat
          bordered
          :loading="loading"
          class="tabla-blanca"
          :no-data-label="
            auth.isAdmin
              ? 'No hay cursos registrados'
              : 'No tienes cursos registrados'
          "
        >
          <template #body-cell-foto="props">
            <q-td class="text-center">
              <q-avatar square size="42px">
                <img
                  :src="
                    props.row.imagen_url ||
                    'https://via.placeholder.com/80x80?text=Curso'
                  "
                />
              </q-avatar>
            </q-td>
          </template>

          <template #body-cell-profesor="props">
            <q-td v-if="auth.isAdmin">
              {{
                props.row.profesor?.usuario
                  ? props.row.profesor.usuario.nombres +
                    " " +
                    props.row.profesor.usuario.apellidos
                  : "Sin asignar"
              }}
            </q-td>
          </template>

          <!-- ⏱ Duración formateada -->
          <template #body-cell-duracion="props">
            <q-td>
              {{
                props.row.duracion_total
                  ? formatearDuracion(props.row.duracion_total)
                  : props.row.duracion_estimada
                  ? formatearDuracion(props.row.duracion_estimada * 60)
                  : "0s"
              }}
            </q-td>
          </template>

          <template #body-cell-acciones="props">
            <q-td class="text-center">
              <div class="row justify-center q-gutter-xs">
                <!-- ✏️ Editar: borrador, rechazado o publicado EN VENTANA DE EDICIÓN -->
                <q-btn
                  v-if="puedeEditarCurso(props.row)"
                  dense
                  flat
                  round
                  icon="edit"
                  color="primary"
                  @click="editCurso(props.row)"
                >
                  <q-tooltip>Editar curso</q-tooltip>
                </q-btn>

                <!-- 🗑 Eliminar: solo borrador / rechazado -->
                <q-btn
                  v-if="
                    auth.isProfessor &&
                    ['borrador', 'rechazado'].includes(props.row.estado)
                  "
                  dense
                  flat
                  round
                  icon="delete"
                  color="negative"
                  @click="deleteCurso(props.row.idcurso)"
                >
                  <q-tooltip>Eliminar curso</q-tooltip>
                </q-btn>

                <q-btn
                  dense
                  flat
                  round
                  icon="school"
                  color="secondary"
                  @click="goUnidades(props.row.idcurso)"
                >
                  <q-tooltip>Ver unidades</q-tooltip>
                </q-btn>

                <q-btn
                  dense
                  flat
                  round
                  icon="visibility"
                  color="orange-10"
                  @click="verComoEstudiante(props.row.idcurso)"
                >
                  <q-tooltip>Ver curso</q-tooltip>
                </q-btn>
              </div>
            </q-td>
          </template>

          <template #body-cell-estado="props">
            <q-td>
              <q-badge
                :color="getEstadoColor(props.row.estado)"
                class="text-white text-weight-bold"
              >
                {{ props.row.estado }}
              </q-badge>
            </q-td>
          </template>
        </q-table>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { api } from "boot/axios";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { useAuthStore } from "src/stores/auth";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const $q = useQuasar();
const router = useRouter();
const auth = useAuthStore();

const cursos = ref([]);
const loading = ref(false);
const categoriasOptions = ref([]);
const loadingCategorias = ref(false);
const modoVista = ref("catalogo");

const filtros = ref({
  nombre: "",
  nivel: null,
  categoria: null,
  estado: null,
});

const niveles = ["Básico", "Intermedio", "Avanzado"];
const estados = [
  "borrador",
  "en_revision",
  "oferta_enviada",
  "pendiente_aceptacion",
  "publicado",
  "rechazado",
];

const columns = computed(() => {
  const base = [
    { name: "foto", label: "Foto", align: "center" },
    { name: "nombre", label: "Nombre", field: "nombre", align: "left" },
    { name: "nivel", label: "Nivel", field: "nivel", align: "left" },
    {
      name: "categoria",
      label: "Categoría",
      field: "categoria_nombre",
      align: "left",
    },
    {
      name: "duracion",
      label: "Duración",
      field: "duracion_estimada",
      align: "left",
    },
    { name: "estado", label: "Estado", field: "estado", align: "left" },
  ];
  if (auth.isAdmin)
    base.splice(3, 0, { name: "profesor", label: "Profesor", align: "left" });
  base.push({ name: "acciones", label: "Acciones", align: "center" });
  return base;
});

function getEstadoColor(estado) {
  const map = {
    borrador: "grey",
    en_revision: "orange",
    oferta_enviada: "blue",
    pendiente_aceptacion: "amber",
    publicado: "green",
    rechazado: "red",
  };
  return map[estado] || "grey";
}

/** 🔐 ¿Puede ver el lápiz de editar este curso? */
function puedeEditarCurso(row) {
  if (!auth.isProfessor) return false;

  if (["borrador", "rechazado"].includes(row.estado)) return true;

  if (
    row.estado === "publicado" &&
    row.edicion_activa &&
    row.edicion_activa.estado === "en_edicion"
  ) {
    return true;
  }
  return false;
}

const filteredCursos = computed(() =>
  cursos.value.filter((c) => {
    const matchNombre =
      !filtros.value.nombre ||
      c.nombre.toLowerCase().includes(filtros.value.nombre.toLowerCase());
    const matchNivel = !filtros.value.nivel || c.nivel === filtros.value.nivel;
    const matchCategoria =
      !filtros.value.categoria || c.idcategoria === filtros.value.categoria;
    const matchEstado =
      !filtros.value.estado || c.estado === filtros.value.estado;
    return matchNombre && matchNivel && matchCategoria && matchEstado;
  })
);

function formatearDuracion(segundos) {
  if (!segundos || segundos <= 0) return "0s";

  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  const s = segundos % 60;

  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  if (m > 0) {
    return `${m}:${String(s).padStart(2, "0")}`;
  }
  return `${s}s`;
}

/* ✅ Exportar Excel para ambos roles */
async function exportToExcel() {
  try {
    const dataToExport = filteredCursos.value.map((c) => ({
      Nombre: c.nombre,
      Nivel: c.nivel || "—",
      Categoría: c.categoria_nombre || "—",
      Estado: c.estado,
      Profesor:
        c.profesor?.usuario?.nombres + " " + c.profesor?.usuario?.apellidos ||
        "—",
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Cursos");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
    });
    saveAs(blob, "Cursos.xlsx");

    $q.notify({
      type: "positive",
      message: "Archivo Excel exportado correctamente",
    });
  } catch (error) {
    console.error("Error al exportar:", error);
    $q.notify({ type: "negative", message: "Error al exportar Excel" });
  }
}

/* === Cargar datos === */
async function loadCursos() {
  loading.value = true;
  try {
    const { data } = await api.get("/cursos");
    cursos.value = (data.data || data).map((c) => ({
      ...c,
      categoria_nombre: c.categoria?.nombre || "Sin categoría",
      imagen_url: c.imagen_url || null,
      edicion_activa: c.edicion_activa || c.edicionActiva || null,
    }));
  } catch {
    $q.notify({ type: "negative", message: "Error cargando cursos" });
  } finally {
    loading.value = false;
  }
}

async function loadCategorias() {
  loadingCategorias.value = true;
  try {
    const { data } = await api.get("/categorias");
    categoriasOptions.value = data;
  } catch {
    $q.notify({ type: "negative", message: "Error cargando categorías" });
  } finally {
    loadingCategorias.value = false;
  }
}

function editCurso(row) {
  const params = { idcurso: row.idcurso };
  const query = {};

  if (
    row.estado === "publicado" &&
    row.edicion_activa &&
    row.edicion_activa.estado === "en_edicion"
  ) {
    query.modo = "edicion";
  }

  router.push({ name: "cursos-edit", params, query });
}

function goUnidades(id) {
  router.push({ name: "unidades-list", params: { idcurso: id } });
}
function verComoEstudiante(idcurso) {
  router.push({ name: "profesor-curso-detalle", params: { idcurso } });
}
function goDashboard() {
  router.push({ name: "index" });
}
async function deleteCurso(id) {
  $q.dialog({
    title: "Confirmar",
    message: "¿Seguro que deseas eliminar este curso?",
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await api.delete(`/cursos/${id}`);
      await loadCursos();
      $q.notify({ type: "positive", message: "Curso eliminado correctamente" });
    } catch {
      $q.notify({ type: "negative", message: "Error eliminando curso" });
    }
  });
}

onMounted(() => {
  loadCursos();
  loadCategorias();
});
</script>

<style scoped>
:root {
  --primary: #b83a2d;
  --accent: #ff6b6b;
  --accent-soft: #ffb347;
  --bg-dark: #111836;
  --bg-card: #19193b;
}

/* 🌌 Fondo general tipo dashboard estudiante */
.cursos-page {
  min-height: 100vh;
  background: radial-gradient(circle at 20% 20%, #19193b, #111836 80%);
  color: #ecf0f1;
  position: relative;
  overflow: hidden;
}

.cursos-content {
  position: relative;
  z-index: 1;
}

/* Óvalos animados */
.dashboard-animated-bg {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.oval {
  position: absolute;
  border-radius: 50%;
  opacity: 0.22;
  filter: blur(20px);
  mix-blend-mode: screen;
}

.oval-1 {
  width: 160px;
  height: 95px;
  background: radial-gradient(circle, rgba(255, 107, 107, 0.95), transparent);
  top: 8%;
  left: 8%;
  animation: ovalMove1 10s ease-in-out infinite alternate;
}

.oval-2 {
  width: 190px;
  height: 110px;
  background: radial-gradient(circle, rgba(120, 170, 255, 0.9), transparent);
  top: 60%;
  left: 72%;
  animation: ovalMove2 11s ease-in-out infinite alternate;
}

.oval-3 {
  width: 170px;
  height: 100px;
  background: radial-gradient(circle, rgba(184, 58, 45, 0.9), transparent);
  top: 32%;
  left: 45%;
  animation: ovalMove3 9s ease-in-out infinite alternate;
}

.oval-4 {
  width: 150px;
  height: 90px;
  background: radial-gradient(circle, rgba(255, 180, 120, 0.9), transparent);
  top: 75%;
  left: 18%;
  animation: ovalMove4 12s ease-in-out infinite alternate;
}

.oval-5 {
  width: 180px;
  height: 100px;
  background: radial-gradient(circle, rgba(160, 120, 255, 0.9), transparent);
  top: 15%;
  left: 78%;
  animation: ovalMove5 13s ease-in-out infinite alternate;
}

/* Animaciones de óvalos */
@keyframes ovalMove1 {
  0% {
    transform: translate(0, 0) scale(1.1, 0.8);
  }
  50% {
    transform: translate(40px, 20px) scale(1.25, 0.9);
  }
  100% {
    transform: translate(-20px, -10px) scale(1, 0.75);
  }
}
@keyframes ovalMove2 {
  0% {
    transform: translate(0, 0) scale(1.1, 0.8);
  }
  50% {
    transform: translate(-50px, -30px) scale(1.25, 0.9);
  }
  100% {
    transform: translate(20px, 15px) scale(1, 0.75);
  }
}
@keyframes ovalMove3 {
  0% {
    transform: translate(0, 0) scale(1, 0.8);
  }
  50% {
    transform: translate(30px, -25px) scale(1.2, 0.9);
  }
  100% {
    transform: translate(-25px, 15px) scale(0.95, 0.7);
  }
}
@keyframes ovalMove4 {
  0% {
    transform: translate(0, 0) scale(1, 0.8);
  }
  50% {
    transform: translate(25px, -20px) scale(1.2, 0.9);
  }
  100% {
    transform: translate(-15px, 10px) scale(0.9, 0.7);
  }
}
@keyframes ovalMove5 {
  0% {
    transform: translate(0, 0) scale(1, 0.8);
  }
  50% {
    transform: translate(-35px, 25px) scale(1.25, 0.9);
  }
  100% {
    transform: translate(20px, -15px) scale(0.95, 0.7);
  }
}

/* 🔹 Título principal */
.titulo-gestion {
  font-size: 2rem;
  font-weight: 800;
  text-align: center;
  background: linear-gradient(90deg, #eb5935, #ff6b6b, #b83a2d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 14px rgba(0, 0, 0, 0.75);
}

/* Botones encabezado */
.btn-volver,
.btn-excel,
.btn-nuevo {
  border-radius: 999px;
}

/* 🎛 Toggle vista (Catálogo / Tabla) */
.toggle-wrapper {
  position: relative;
  z-index: 2;
}

.toggle-vista {
  background: linear-gradient(145deg, #2d7ec5, #42a5f5);
  border-radius: 999px;
  padding: 4px;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.8);
}

.toggle-vista :deep(.q-btn-toggle__content) {
  border-radius: 999px;
}

.toggle-vista :deep(.q-btn) {
  border-radius: 999px !important;
  font-weight: 600;
  text-transform: none;
  min-width: 120px;
}

.toggle-vista :deep(.q-btn--active) {
  background: #ffffff !important;
  color: #1e88e5 !important;
}

/* 🎨 Filtros */
.bg-filtros {
  background: rgba(9, 11, 30, 0.96);
  border-radius: 24px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(18px);
}

.campo-filtro {
  background: transparent;
}

/* Etiqueta arriba del filtro */
.filtro-label {
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: #c6cffd;
  margin-left: 10px;
  margin-bottom: 4px;
}

/* Campo tipo píldora morado */
.campo-filtro :deep(.q-field__control) {
  background: #4115a8ce !important;
  border-radius: 999px !important;
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.05);
  min-height: 44px;
}

/* Foco */
.campo-filtro :deep(.q-field--focused .q-field__control) {
  border-color: #42a5f5 !important;
  box-shadow: 0 0 0 2px rgba(66, 165, 245, 0.7);
}

/* Texto e íconos dentro del campo */
.campo-filtro :deep(.q-field__native),
.campo-filtro :deep(.q-field__input) {
  color: #eee6e6 !important;
  font-weight: 500;
}

/* Placeholders bien visibles */
.campo-filtro :deep(input::placeholder),
.campo-filtro :deep(.q-placeholder) {
  color: #fff6f6 !important;
  opacity: 0.95 !important;
}

/* Icono de desplegable */
.campo-filtro :deep(.q-field__append .q-icon),
.campo-filtro :deep(.q-field__prepend .q-icon) {
  color: rgba(255, 255, 255, 0.9);
}

/* ========= TABLA ========= */
.tabla-blanca {
  background: rgba(25, 25, 59, 0.95) !important;
  color: #ecf0f1 !important;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 18px 45px rgba(0, 0, 0, 0.9);
  overflow: hidden;
  font-weight: 500;
  margin-top: 12px;
}

/* Encabezado */
.tabla-blanca thead th {
  background: linear-gradient(90deg, #232a55, #323c78) !important;
  color: #ffffff !important;
  text-transform: uppercase;
  font-weight: 700;
  font-size: 0.9rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

/* Filas */
.tabla-blanca tbody td {
  background: rgba(14, 18, 44, 0.98) !important;
  color: #e0e6ff !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
  transition: background 0.25s ease, transform 0.15s ease;
}

.tabla-blanca tbody tr:nth-child(even) td {
  background: rgba(22, 26, 58, 0.98) !important;
}

.tabla-blanca tbody tr:hover td {
  background: radial-gradient(circle at 0 0, #2b3569, #151936) !important;
}

/* Bottom */
.tabla-blanca .q-table__bottom {
  background: rgba(9, 11, 30, 0.98) !important;
  color: #d0d7ff !important;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.tabla-blanca :deep(.q-field__control) {
  background: rgba(8, 11, 32, 0.95) !important;
  border-radius: 999px !important;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.tabla-blanca :deep(.q-field__native),
.tabla-blanca :deep(.q-field__input) {
  color: #e0e6ff !important;
}

.tabla-blanca :deep(.q-field__append .q-icon),
.tabla-blanca :deep(.q-field__prepend .q-icon) {
  color: rgba(255, 255, 255, 0.7) !important;
}

/* 🧩 Cards cursos */
.curso-card {
  border-radius: 18px;
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
  background: rgba(25, 25, 59, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.9);
  color: #ecf0f1;
}
.curso-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 24px 52px rgba(0, 0, 0, 1);
}
.curso-img-container {
  position: relative;
  width: 100%;
  height: 190px;
  overflow: hidden;
}
.curso-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}
.curso-card:hover .curso-img {
  transform: scale(1.08);
}
.curso-overlay {
  position: absolute;
  bottom: 0;
  width: 100%;
  padding: 8px 12px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.7), transparent);
}
.curso-titulo {
  color: #fff;
  font-size: 1.3rem;
  font-weight: 700;
}

/* Detalles dentro de la card */
.detalle-linea {
  display: flex;
  align-items: center;
  margin-bottom: 4px;
}
.detalle-label {
  font-weight: 600;
  font-size: 0.98rem;
  color: #f5f5f5;
  margin-right: 4px;
}
.detalle-value {
  font-size: 0.98rem;
  color: #e0e6ff;
}

/* Botones card */
.acciones-card {
  padding: 16px 20px 20px;
  gap: 12px;
}

.btn-card-principal,
.btn-card-secundario {
  min-width: 150px;
  border-radius: 999px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Principal: naranja */
.btn-card-principal {
  background: linear-gradient(135deg, #ffb347, #ff8c1a);
  color: #ffffff !important;
  box-shadow: 0 0 18px rgba(255, 140, 26, 0.85);
}
.btn-card-principal:hover {
  box-shadow: 0 0 26px rgba(255, 140, 26, 1);
}

/* Secundario */
.btn-card-secundario {
  background: transparent;
  color: #ffb347;
  border: 2px solid rgba(255, 179, 71, 0.85);
}
.btn-card-secundario:hover {
  background: rgba(255, 179, 71, 0.12);
}

@media (max-width: 768px) {
  .titulo-gestion {
    font-size: 1.5rem;
  }
}
</style>

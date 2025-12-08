<template>
  <q-page class="solicitudes-profesores-page q-pa-none">
    <!-- Fondo animado -->
    <div class="bubble-bg">
      <div class="bubble bubble-1"></div>
      <div class="bubble bubble-2"></div>
      <div class="bubble bubble-3"></div>
      <div class="bubble bubble-4"></div>
    </div>
    <div class="wave-bg">
      <div class="wave"></div>
    </div>

    <!-- Contenido -->
    <div class="page-inner q-pa-md">
      <!-- 🌈 Título -->
      <div class="text-h4 text-bold text-center q-mb-sm titulo-luminoso">
        Gestión de Cursos Pendientes, Ofertas, Rechazados y Ediciones
      </div>
      <div class="text-center text-grey-4 q-mb-lg">
        Filtra, revisa y gestiona el estado de los cursos propuestos por los
        profesores.
      </div>

      <!-- 🔘 Filtros -->
      <q-card class="q-pa-lg bg-card q-mb-lg shadow-4">
        <!-- Fila 1: buscador + filtro principal -->
        <div class="row q-col-gutter-md items-center">
          <div class="col-12 col-md-6">
            <q-input
              v-model="busquedaProfesor"
              label="Buscar por profesor"
              dense
              outlined
              dark
              rounded
              color="white"
              debounce="300"
              clearable
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>
          </div>

          <div class="col-12 col-md-6">
            <q-btn-toggle
              v-model="tipoVista"
              spread
              rounded
              unelevated
              class="estado-toggle"
              :options="[
                { label: 'Publicación', value: 'publicacion' },
                { label: 'Edición', value: 'edicion' },
              ]"
            />
          </div>
        </div>

        <!-- Fila 2: subfiltros -->
        <div class="row q-col-gutter-md q-mt-md">
          <div class="col-12">
            <!-- Subfiltros de publicación -->
            <q-btn-toggle
              v-if="tipoVista === 'publicacion'"
              v-model="estadoFiltro"
              spread
              rounded
              unelevated
              class="estado-toggle"
              :options="[
                { label: 'Todos', value: 'todos' },
                { label: 'En revisión', value: 'en_revision' },
                { label: 'Oferta enviada', value: 'oferta_enviada' },
                { label: 'Rechazados', value: 'rechazado' },
              ]"
            />

            <!-- Subfiltros de edición -->
            <q-btn-toggle
              v-else
              v-model="filtroEdicion"
              spread
              rounded
              unelevated
              class="estado-toggle"
              :options="[
                { label: 'Todas', value: 'todas' },
                { label: 'Pendiente', value: 'pendiente' },
                { label: 'En edición', value: 'en_edicion' },
                { label: 'En revisión', value: 'en_revision' },
              ]"
            />
          </div>
        </div>
      </q-card>

      <!-- Loader -->
      <q-inner-loading :showing="loading">
        <q-spinner size="40px" color="red-5" />
      </q-inner-loading>

      <!-- Sin cursos -->
      <div
        v-if="!loading && cursosFiltrados.length === 0"
        class="text-grey-5 text-center q-mt-xl"
      >
        <q-icon name="inbox" size="56px" class="q-mb-sm" />
        <div>No hay cursos que coincidan con los filtros.</div>
      </div>

      <!-- 🔹 Grid de cursos -->
      <div v-else class="row q-col-gutter-md">
        <div
          v-for="curso in cursosFiltrados"
          :key="curso.idcurso"
          class="col-12 col-md-6 col-lg-4"
        >
          <q-card bordered class="curso-card shadow-4 hover-card">
            <!-- Imagen -->
            <div class="curso-img-container">
              <img :src="fixUrlCurso(curso)" class="curso-img" />
              <div class="curso-overlay">
                <!-- Badge: usa estado de publicación o de edición según vista -->
                <q-badge
                  :color="badgeColor(curso)"
                  class="text-white text-bold"
                >
                  {{ badgeLabel(curso) }}
                </q-badge>
              </div>
            </div>

            <!-- Info -->
            <q-card-section>
              <!-- Título del curso -->
              <div class="curso-titulo-card q-mb-xs">
                <q-icon
                  name="menu_book"
                  size="20px"
                  class="q-mr-sm text-accent"
                />
                <span>Curso: {{ curso.nombre }}</span>
              </div>

              <!-- Categoría -->
              <div class="detalle-linea">
                <q-icon
                  name="category"
                  size="18px"
                  class="q-mr-xs text-accent"
                />
                <span class="detalle-label">Categoría:</span>
                <span class="detalle-value">
                  {{ curso.categoria?.nombre || "Sin categoría" }}
                </span>
              </div>

              <!-- Profesor -->
              <div class="detalle-linea">
                <q-icon name="person" size="18px" class="q-mr-xs text-accent" />
                <span class="detalle-label">Profesor:</span>
                <span class="detalle-value">
                  {{ curso.profesor?.usuario?.nombres || "Desconocido" }}
                </span>
              </div>

              <!-- 📝 Solicitud de edición (solo si hay activa) -->
              <div v-if="getEdicionActiva(curso)" class="detalle-linea q-mt-xs">
                <q-icon
                  name="edit_note"
                  size="18px"
                  class="q-mr-xs text-accent"
                />
                <span class="detalle-label">Edición:</span>
                <span class="detalle-value">
                  {{ getLabelEstadoEdicion(getEdicionActiva(curso).estado) }}
                </span>
              </div>
            </q-card-section>

            <q-separator color="grey-7" />

            <!-- Acciones -->
            <q-card-actions align="right" class="q-gutter-sm q-px-md q-pb-md">
              <!-- 👁️ Ver curso -->
              <q-btn
                color="teal-5"
                icon="visibility"
                label="Ver curso"
                dense
                glossy
                @click="verDetalle(curso)"
              />

              <!-- 💬 Ver comentarios -->
              <q-btn
                v-if="Number(curso.num_observaciones) > 0"
                color="info"
                icon="comment"
                label="Comentarios"
                dense
                glossy
                @click="cargarObservaciones(curso.idcurso)"
              />

              <!-- 📝 Ver solicitud de edición -->
              <q-btn
                v-if="getEdicionActiva(curso)"
                color="deep-purple-4"
                icon="edit_note"
                label="Ver solicitud edición"
                dense
                glossy
                @click="abrirDialogoEdicion(curso)"
              />

              <!-- 🟢 Estados publicación (solo sentido en vista publicación) -->
              <q-btn
                v-if="
                  tipoVista === 'publicacion' && curso.estado === 'en_revision'
                "
                color="positive"
                icon="local_offer"
                label="Enviar oferta"
                dense
                glossy
                @click="abrirDialogo(curso)"
              />

              <q-btn
                v-else-if="
                  tipoVista === 'publicacion' &&
                  curso.estado === 'oferta_enviada'
                "
                color="amber-5"
                icon="visibility"
                label="Ver oferta"
                dense
                glossy
                @click="verOferta(curso)"
              />

              <!-- ❌ Rechazo (solo en publicación y sin edición en curso) -->
              <q-btn
                v-if="
                  tipoVista === 'publicacion' &&
                  curso.estado !== 'rechazado' &&
                  !tieneEdicionEnCurso(curso)
                "
                color="negative"
                icon="close"
                label="Rechazar"
                dense
                glossy
                @click="abrirDialogoRechazo(curso)"
              />

              <q-btn
                v-else-if="curso.estado === 'rechazado'"
                color="negative"
                icon="highlight_off"
                label="Rechazado"
                dense
                flat
              />
            </q-card-actions>
          </q-card>
        </div>
      </div>
    </div>

    <!-- 💬 Diálogo de observaciones -->
    <q-dialog v-model="dialogObservaciones">
      <q-card style="min-width: 500px; max-width: 600px" class="bg-card">
        <q-card-section class="bg-primary text-white">
          <div class="text-h6">Historial de Observaciones</div>
        </q-card-section>

        <q-card-section v-if="observaciones.length">
          <div
            v-for="obs in observaciones"
            :key="obs.idobservacion"
            class="q-mb-md"
          >
            <q-item>
              <q-item-section avatar>
                <q-icon
                  :name="
                    obs.tipo === 'rechazo'
                      ? 'highlight_off'
                      : obs.tipo === 'contraoferta'
                      ? 'swap_horiz'
                      : 'info'
                  "
                  :color="
                    obs.tipo === 'rechazo'
                      ? 'negative'
                      : obs.tipo === 'contraoferta'
                      ? 'amber'
                      : 'info'
                  "
                />
              </q-item-section>
              <q-item-section>
                <div class="text-body2 text-weight-medium text-white">
                  {{ obs.comentario }}
                </div>
                <div class="text-caption text-grey-4">
                  {{ formatDate(obs.created_at) }} —
                  {{
                    obs.tipo === "rechazo"
                      ? "Rechazo"
                      : obs.tipo === "contraoferta"
                      ? "Contraoferta"
                      : "Observación"
                  }}
                </div>
              </q-item-section>
            </q-item>
            <q-separator color="grey-8" />
          </div>
        </q-card-section>

        <q-card-section v-else>
          <div class="text-grey-5 text-center q-mt-md">
            No hay observaciones registradas.
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cerrar" color="grey-3" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- ❌ Diálogo de rechazo -->
    <q-dialog v-model="dialogRechazo">
      <q-card style="min-width: 450px" class="bg-card">
        <q-card-section class="bg-negative text-white">
          <div class="text-h6">Rechazar Curso</div>
        </q-card-section>

        <q-card-section>
          <q-input
            v-model="comentarioRechazo"
            type="textarea"
            label="Motivo del rechazo o sugerencia"
            autogrow
            outlined
            dense
            dark
            color="white"
          />
        </q-card-section>

        <q-separator color="grey-8" />
        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="grey-3" v-close-popup />
          <q-btn
            color="negative"
            label="Confirmar rechazo"
            :disable="!comentarioRechazo"
            @click="rechazarCursoConfirmado"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- 💼 Diálogo de oferta -->
    <q-dialog v-model="dialogOferta">
      <q-card style="min-width: 500px" class="bg-card">
        <q-card-section
          :class="
            cursoSeleccionado?.estado === 'oferta_enviada'
              ? 'bg-amber text-white'
              : 'bg-primary text-white'
          "
        >
          <div class="text-h6">
            {{
              cursoSeleccionado?.estado === "oferta_enviada"
                ? "Oferta enviada al profesor"
                : "Configurar nueva oferta"
            }}
          </div>
        </q-card-section>

        <!-- Mostrar oferta enviada -->
        <q-card-section
          v-if="cursoSeleccionado?.estado === 'oferta_enviada' && oferta"
          class="text-white"
        >
          <div class="text-subtitle2 q-mb-sm">
            Curso: {{ oferta.curso?.nombre }}
          </div>
          <div>Duración: {{ oferta.duracion_meses }} meses</div>
          <div>Precio por clase: {{ oferta.tarifa_por_clase }} Bs</div>
          <div>Precio por mes: {{ oferta.tarifa_por_mes }} Bs</div>
          <div class="q-mt-sm text-bold">
            💰 Total: {{ oferta.costo_total }} Bs
          </div>
        </q-card-section>

        <!-- Nueva oferta -->
        <q-card-section v-else>
          <q-form class="q-gutter-md">
            <q-input
              v-model.number="ofertaData.num_clases"
              label="Número de clases"
              readonly
              outlined
              dense
              dark
              color="white"
            />
            <q-input
              v-model.number="ofertaData.tarifa_por_clase"
              label="Precio por clase (Bs)"
              outlined
              dense
              dark
              color="white"
              type="number"
            />
            <q-input
              v-model.number="ofertaData.tarifa_por_mes"
              label="Precio por mes (Bs)"
              outlined
              dense
              dark
              color="white"
              type="number"
            />
            <q-input
              v-model.number="ofertaData.duracion_meses"
              label="Duración (meses)"
              outlined
              dense
              dark
              color="white"
              type="number"
            />
            <q-input
              :model-value="costoTotal"
              label="Costo total (Bs)"
              outlined
              dense
              dark
              color="white"
              readonly
            />
          </q-form>
        </q-card-section>

        <q-separator color="grey-8" />
        <q-card-actions align="right">
          <q-btn flat label="Cerrar" color="grey-3" v-close-popup />
          <q-btn
            v-if="cursoSeleccionado?.estado === 'en_revision'"
            color="positive"
            label="Enviar oferta al profesor"
            @click="guardarOferta"
            :loading="loading"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- ✏️ Diálogo solicitud de edición -->
    <q-dialog v-model="dialogEdicion">
      <q-card class="dialog-edicion-card">
        <!-- Header -->
        <q-card-section
          class="dialog-edicion-header row items-center justify-between"
        >
          <div class="text-h6">Solicitud de edición</div>

          <q-badge
            v-if="solicitudEdicion"
            class="text-bold"
            color="deep-purple-2"
            text-color="black"
            align="middle"
          >
            {{ getLabelEstadoEdicion(solicitudEdicion.estado) }}
          </q-badge>
        </q-card-section>

        <!-- Body -->
        <q-card-section v-if="solicitudEdicion" class="dialog-edicion-body">
          <div class="q-mb-md">
            <div class="edicion-label">Curso</div>
            <div class="edicion-value">
              {{ cursoSeleccionado?.nombre }}
            </div>
          </div>

          <div class="row q-col-gutter-md q-mb-md">
            <div class="col-12 col-md-6">
              <div class="edicion-label">Profesor</div>
              <div class="edicion-value">
                {{
                  cursoSeleccionado?.profesor?.usuario?.nombres || "Sin nombre"
                }}
              </div>
            </div>
            <div class="col-12 col-md-6">
              <div class="edicion-label">Fecha de solicitud</div>
              <div class="edicion-value">
                {{
                  solicitudEdicion.created_at
                    ? formatDate(solicitudEdicion.created_at)
                    : "Sin fecha"
                }}
              </div>
            </div>
          </div>

          <div class="q-mt-sm">
            <div class="edicion-label">Motivo del profesor</div>
            <div class="edicion-motivo q-mt-xs">
              {{
                solicitudEdicion.motivo && solicitudEdicion.motivo.trim() !== ""
                  ? solicitudEdicion.motivo
                  : "Sin motivo especificado."
              }}
            </div>
          </div>
        </q-card-section>

        <!-- Acciones -->
        <q-card-actions
          align="right"
          class="dialog-edicion-actions q-gutter-sm"
        >
          <q-btn flat label="Cerrar" color="grey-3" v-close-popup />

          <!-- Aprobar (pendiente → en_edicion) -->
          <q-btn
            v-if="solicitudEdicion && solicitudEdicion.estado === 'pendiente'"
            color="positive"
            icon="check_circle"
            label="Aprobar edición"
            :loading="loadingAprobandoEdicion"
            @click="aprobarEdicion"
          />

          <!-- Cerrar (en_revision → cerrada) -->
          <q-btn
            v-if="solicitudEdicion && solicitudEdicion.estado === 'en_revision'"
            color="deep-purple-4"
            icon="task_alt"
            label="Cerrar edición"
            :loading="loadingCerrandoEdicion"
            @click="cerrarEdicion"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { api } from "boot/axios";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";

const $q = useQuasar();
const router = useRouter();

const cursos = ref([]);
const loading = ref(false);

// vista principal
const tipoVista = ref("publicacion"); // 'publicacion' | 'edicion'

// subfiltros
const estadoFiltro = ref("todos"); // publicación
const filtroEdicion = ref("todas"); // edición

const busquedaProfesor = ref("");

// Diálogos y datos
const dialogOferta = ref(false);
const dialogObservaciones = ref(false);
const dialogRechazo = ref(false);
const dialogEdicion = ref(false);

const cursoSeleccionado = ref(null);
const oferta = ref(null);
const observaciones = ref([]);
const comentarioRechazo = ref("");
const solicitudEdicion = ref(null);

const loadingAprobandoEdicion = ref(false);
const loadingCerrandoEdicion = ref(false);

// Datos de oferta
const ofertaData = ref({
  num_clases: 0,
  tarifa_por_clase: 30,
  tarifa_por_mes: 10,
  duracion_meses: 1,
});

// 💰 Total dinámico
const costoTotal = computed(
  () =>
    ofertaData.value.num_clases * ofertaData.value.tarifa_por_clase +
    ofertaData.value.duracion_meses * ofertaData.value.tarifa_por_mes
);

// 📦 Cargar cursos
async function loadCursos() {
  loading.value = true;
  try {
    const { data } = await api.get("/admin/cursos/pendientes");
    cursos.value = data.cursos || [];
  } catch {
    $q.notify({ type: "negative", message: "Error cargando cursos" });
  } finally {
    loading.value = false;
  }
}

// helper para tomar la edición activa (snake o camel)
// ⚠️ Si la edición está 'cerrada', NO se considera activa para esta pantalla
function getEdicionActiva(curso) {
  const edicion = curso.edicion_activa || curso.edicionActiva || null;
  if (!edicion) return null;

  const estado = (edicion.estado || "").toLowerCase();
  if (estado === "cerrada") {
    // para el front es como si no hubiera edición activa
    return null;
  }

  return edicion;
}

// 👉 helper: ¿tiene una edición en curso?
function tieneEdicionEnCurso(curso) {
  const edicion = getEdicionActiva(curso);
  if (!edicion) return false;
  const e = (edicion.estado || "").toLowerCase();
  // estados que consideramos "flujo de edición"
  return ["pendiente", "en_edicion", "en_revision"].includes(e);
}

// 🔹 Abrir diálogo de oferta (nueva)
async function abrirDialogo(curso) {
  cursoSeleccionado.value = curso;
  try {
    const { data } = await api.get(
      `/admin/cursos/${curso.idcurso}/aprobar-preview`
    );
    ofertaData.value.num_clases = data.num_clases ?? 0;
  } catch {
    ofertaData.value.num_clases = 0;
    $q.notify({
      type: "warning",
      message: "No se pudo obtener el número de clases",
    });
  }
  dialogOferta.value = true;
}

// 🔹 Ver oferta ya enviada
async function verOferta(curso) {
  cursoSeleccionado.value = curso;
  oferta.value = null;
  loading.value = true;
  try {
    const { data } = await api.get(`/profesor/cursos/${curso.idcurso}/oferta`);
    oferta.value = data.oferta;
    dialogOferta.value = true;
  } catch {
    $q.notify({
      type: "negative",
      message: "No se pudo cargar la oferta de este curso",
    });
  } finally {
    loading.value = false;
  }
}

// 🔹 Guardar oferta
async function guardarOferta() {
  if (!cursoSeleccionado.value) return;
  loading.value = true;
  try {
    const payload = {
      tarifa_por_clase: ofertaData.value.tarifa_por_clase,
      tarifa_por_mes: ofertaData.value.tarifa_por_mes,
      duracion_meses: ofertaData.value.duracion_meses,
    };
    await api.patch(
      `/admin/cursos/${cursoSeleccionado.value.idcurso}/aprobar`,
      payload
    );
    $q.notify({ type: "positive", message: "Oferta enviada correctamente" });
    dialogOferta.value = false;
    loadCursos();
  } catch {
    $q.notify({ type: "negative", message: "Error al enviar oferta" });
  } finally {
    loading.value = false;
  }
}

// 🔹 Rechazo
function abrirDialogoRechazo(curso) {
  cursoSeleccionado.value = curso;
  comentarioRechazo.value = "";
  dialogRechazo.value = true;
}

async function rechazarCursoConfirmado() {
  if (!cursoSeleccionado.value) return;
  loading.value = true;
  try {
    await api.patch(
      `/admin/cursos/${cursoSeleccionado.value.idcurso}/rechazar`,
      {
        comentario: comentarioRechazo.value,
      }
    );
    $q.notify({ type: "negative", message: "Curso rechazado correctamente" });
    dialogRechazo.value = false;
    loadCursos();
  } catch {
    $q.notify({ type: "negative", message: "Error al rechazar curso" });
  } finally {
    loading.value = false;
  }
}

// 🔹 Observaciones
async function cargarObservaciones(idcurso) {
  try {
    const { data } = await api.get(`/observaciones/curso/${idcurso}`);
    observaciones.value = data.data;
    dialogObservaciones.value = true;
  } catch {
    $q.notify({ type: "negative", message: "Error cargando observaciones" });
  }
}

// 🔹 Ver detalle
function verDetalle(curso) {
  router.push({
    name: "admin-curso-detalle",
    params: { idcurso: curso.idcurso },
  });
}

// 🔹 Ver solicitud de edición
function abrirDialogoEdicion(curso) {
  cursoSeleccionado.value = curso;
  solicitudEdicion.value = getEdicionActiva(curso);
  dialogEdicion.value = true;
}

// ✅ Aprobar solicitud de edición (pendiente → en_edicion)
async function aprobarEdicion() {
  if (!solicitudEdicion.value || !cursoSeleccionado.value) return;

  loadingAprobandoEdicion.value = true;

  try {
    await api.patch(
      `/admin/curso-ediciones/${solicitudEdicion.value.id}/aprobar`
    );

    solicitudEdicion.value.estado = "en_edicion";

    $q.notify({
      type: "positive",
      message: "Edición aprobada. El profesor ya puede modificar el curso.",
    });

    dialogEdicion.value = false;
    await loadCursos();
  } catch (error) {
    console.error(error);
    $q.notify({
      type: "negative",
      message: "No se pudo aprobar la solicitud de edición.",
    });
  } finally {
    loadingAprobandoEdicion.value = false;
  }
}

// ✅ Cerrar edición (en_revision → cerrada)
async function cerrarEdicion() {
  if (!solicitudEdicion.value || !cursoSeleccionado.value) return;

  loadingCerrandoEdicion.value = true;

  try {
    await api.patch(
      `/admin/curso-ediciones/${solicitudEdicion.value.id}/cerrar`
    );

    $q.notify({
      type: "positive",
      message: "Edición cerrada. El curso queda nuevamente publicado.",
    });

    dialogEdicion.value = false;
    await loadCursos();
  } catch (error) {
    console.error(error);
    $q.notify({
      type: "negative",
      message: "No se pudo cerrar la edición.",
    });
  } finally {
    loadingCerrandoEdicion.value = false;
  }
}

// 🎨 Helpers visuales
function fixUrlCurso(curso) {
  if (curso.imagen_url) return curso.imagen_url;
  if (curso.imagen) return `http://127.0.0.1:8000/storage/${curso.imagen}`;
  return "/images/curso-placeholder.png";
}

function getColorEstado(estado) {
  return (
    {
      en_revision: "blue-6",
      oferta_enviada: "amber-7",
      rechazado: "red-6",
      publicado: "green-6",
    }[estado] || "grey-6"
  );
}
function getLabelEstado(estado) {
  return (
    {
      en_revision: "En revisión",
      oferta_enviada: "Oferta enviada",
      rechazado: "Rechazado",
      publicado: "Publicado",
    }[estado] || estado
  );
}

// colores/labels para estados de edición
function getColorEstadoEdicion(estado) {
  const e = (estado || "").toLowerCase();
  return (
    {
      pendiente: "deep-purple-3",
      en_edicion: "deep-purple-6",
      en_revision: "indigo-5",
    }[e] || "grey-6"
  );
}
function getLabelEstadoEdicion(estado) {
  const e = (estado || "").toLowerCase();
  return (
    {
      pendiente: "Edición pendiente",
      en_edicion: "En edición",
      en_revision: "Edición en revisión",
    }[e] || estado
  );
}

// badge dinámico según vista
function badgeColor(curso) {
  const edicion = getEdicionActiva(curso);
  if (tipoVista.value === "edicion" && edicion) {
    return getColorEstadoEdicion(edicion.estado);
  }
  return getColorEstado(curso.estado);
}
function badgeLabel(curso) {
  const edicion = getEdicionActiva(curso);
  if (tipoVista.value === "edicion" && edicion) {
    return getLabelEstadoEdicion(edicion.estado);
  }
  return getLabelEstado(curso.estado);
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString("es-BO", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

// 🔍 Filtrado según vista
const cursosFiltrados = computed(() =>
  cursos.value.filter((c) => {
    const edicion = getEdicionActiva(c);

    // 1) filtro por tipo de vista
    let matchEstado = true;

    if (tipoVista.value === "publicacion") {
      // estados válidos para flujo de publicación
      const estadosPublicacion = ["en_revision", "oferta_enviada", "rechazado"];

      // si el curso NO está en estos estados, no se muestra (se excluye 'publicado')
      if (!estadosPublicacion.includes(c.estado)) {
        return false;
      }

      // si tiene una edición en curso, tampoco se muestra aquí
      if (tieneEdicionEnCurso(c)) {
        return false;
      }

      if (estadoFiltro.value !== "todos") {
        matchEstado = c.estado === estadoFiltro.value;
      }
    } else {
      // vista edición
      if (!edicion) {
        matchEstado = false;
      } else if (filtroEdicion.value !== "todas") {
        matchEstado = edicion.estado === filtroEdicion.value;
      }
    }

    // 2) filtro por profesor
    const nombreProf = c.profesor?.usuario?.nombres || "";
    const matchProf = nombreProf
      .toLowerCase()
      .includes(busquedaProfesor.value.toLowerCase());

    return matchEstado && (busquedaProfesor.value === "" || matchProf);
  })
);

onMounted(loadCursos);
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
  background: linear-gradient(90deg, #ffe0cc, #ffb199, #fff176);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 25px rgba(255, 193, 158, 0.7);
}

/* 🧊 Card de filtros */
.bg-card {
  background: rgba($bg-card, 0.9);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(10px);
}

/* Toggle general */
.estado-toggle {
  background: rgba(10, 12, 30, 0.85);
  border-radius: 999px;
  padding: 2px;
}

.estado-toggle :deep(.q-btn) {
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.78rem;
  border-radius: 999px !important;
  background: transparent;
  color: #d0d3ff;
}

.estado-toggle :deep(.q-btn--active) {
  background: #ffffff;
  color: #151729;
  box-shadow: 0 0 12px rgba(255, 255, 255, 0.4);
}

/* Card de curso */
.curso-card {
  background: rgba($bg-card, 0.95);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(10px);
  color: #fff;
}

.hover-card {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.hover-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 14px 38px rgba(0, 0, 0, 0.7);
}

/* Imagen y card */
.curso-img-container {
  position: relative;
  width: 100%;
  height: 150px;
  overflow: hidden;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.curso-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(0.9);
  transition: transform 0.3s ease;
}
.curso-card:hover .curso-img {
  transform: scale(1.03);
}
.curso-overlay {
  position: absolute;
  top: 10px;
  left: 10px;
}

/* Título dentro de la tarjeta */
.curso-titulo-card {
  font-size: 1.1rem;
  font-weight: 700;
  color: #fdf5f3;
  display: flex;
  align-items: center;
}
.curso-titulo-card span {
  line-height: 1.2;
}

.text-accent {
  color: $accent;
}

/* Detalles */
.detalle-linea {
  display: flex;
  align-items: center;
  margin-top: 4px;
}
.detalle-label {
  font-weight: 600;
  font-size: 0.95rem;
  color: #ffd9c9;
  margin-right: 4px;
}
.detalle-value {
  font-size: 0.95rem;
  color: #ffffff;
}

/* 🔹 Modal de edición */
.dialog-edicion-card {
  min-width: 520px;
  max-width: 720px;
  background: #151729; // fondo uniforme
  color: #ffffff;
  border-radius: 26px;
  box-shadow: 0 20px 55px rgba(0, 0, 0, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.dialog-edicion-header {
  background: linear-gradient(90deg, #b388ff, #7c4dff);
  color: #fff;
  border-top-left-radius: 26px;
  border-top-right-radius: 26px;
  padding-top: 18px;
  padding-bottom: 18px;
}

.dialog-edicion-body {
  padding: 20px 26px 10px 26px;
}

.dialog-edicion-actions {
  padding: 0 18px 14px 18px;
}

.edicion-label {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #c5b5ff;
  margin-bottom: 2px;
}

.edicion-value {
  font-size: 1rem;
  font-weight: 600;
  color: #ffffff;
}

.edicion-motivo {
  border-radius: 14px;
  padding: 10px 12px;
  background: rgba(12, 10, 35, 0.85);
  border: 1px solid rgba(197, 181, 255, 0.35);
  font-size: 0.95rem;
  line-height: 1.4;
}

/* Responsive */
@media (max-width: 768px) {
  .curso-card {
    border-radius: 16px;
  }

  .dialog-edicion-card {
    min-width: 0;
    width: 100%;
  }
}
</style>

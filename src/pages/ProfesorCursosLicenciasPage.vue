<template>
  <q-page class="licencia-page q-pa-md">
    <!-- 🧑‍🏫 Encabezado -->
    <div class="titulo-licencia q-mb-md">Mis Cursos y Estado de Licencia</div>

    <!-- 🔘 Filtros principales en card -->
    <q-card class="q-pa-lg bg-card-filtros q-mb-lg shadow-4">
      <!-- Fila 1: buscador + vista Publicación / Edición -->
      <div class="row q-col-gutter-md items-center">
        <div class="col-12 col-md-6">
          <q-input
            v-model="busquedaCurso"
            label="Buscar por curso"
            dense
            outlined
            rounded
            dark
            color="white"
            debounce="300"
            clearable
          >
            <template #prepend>
              <q-icon name="search" />
            </template>
          </q-input>
        </div>

        <div class="col-12 col-md-6">
          <q-btn-toggle
            v-model="tipoVista"
            spread
            rounded
            unelevated
            glossy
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
          <!-- Filtros de publicación -->
          <q-btn-toggle
            v-if="tipoVista === 'publicacion'"
            v-model="estadoFiltro"
            spread
            rounded
            unelevated
            glossy
            class="estado-toggle"
            :options="[
              { label: 'Todos', value: 'todos' },
              { label: 'Borrador', value: 'borrador' },
              { label: 'En revisión', value: 'en_revision' },
              { label: 'Oferta enviada', value: 'oferta_enviada' },
              { label: 'Publicado', value: 'publicado' },
              { label: 'Rechazado', value: 'rechazado' },
            ]"
          />

          <!-- Filtros de edición -->
          <q-btn-toggle
            v-else
            v-model="filtroEdicion"
            spread
            rounded
            unelevated
            glossy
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
      <q-spinner size="40px" color="primary" />
    </q-inner-loading>

    <!-- Sin cursos -->
    <div
      v-if="!loading && cursosFiltrados.length === 0"
      class="text-grey-4 text-center q-mt-xl"
    >
      No se encontraron cursos para este estado.
    </div>

    <!-- 🔹 Lista de cursos -->
    <div class="row q-col-gutter-md">
      <div
        v-for="curso in cursosFiltrados"
        :key="curso.idcurso"
        class="col-12 col-md-6 col-lg-4"
      >
        <q-card bordered class="shadow-4 hover-card licencia-card">
          <!-- Imagen -->
          <div class="curso-img-container">
            <img :src="fixUrlCurso(curso)" class="curso-img" />
            <div class="curso-overlay">
              <transition name="fade">
                <q-badge
                  :color="badgeColor(curso)"
                  class="estado-badge text-white text-bold"
                >
                  {{ badgeLabel(curso) }}
                </q-badge>
              </transition>
            </div>
          </div>

          <!-- Info -->
          <q-card-section>
            <!-- Título del curso -->
            <div class="curso-titulo-card q-mb-xs">
              <span>Curso: {{ curso.nombre }}</span>
            </div>

            <!-- Categoría -->
            <div class="detalle-linea">
              <span class="detalle-label">Categoría:</span>
              <span class="detalle-value">
                {{ curso.categoria?.nombre || "Sin categoría" }}
              </span>
            </div>

            <!-- Clases -->
            <div class="detalle-linea">
              <span class="detalle-label">Clases:</span>
              <span class="detalle-value">
                {{ curso.num_clases || 0 }}
              </span>
            </div>

            <!-- Duración (si existe) -->
            <div
              class="detalle-linea"
              v-if="curso.duracion_total || curso.duracion_estimada"
            >
              <span class="detalle-label">Duración:</span>
              <span class="detalle-value">
                {{
                  curso.duracion_total
                    ? formatearDuracion(curso.duracion_total)
                    : formatearDuracion((curso.duracion_estimada || 0) * 60)
                }}
              </span>
            </div>

            <!-- 📝 Info de edición activa -->
            <div v-if="getEdicionActiva(curso)" class="detalle-linea q-mt-sm">
              <q-badge color="secondary" class="text-white">
                Edición:
                {{ getLabelEstadoEdicion(getEdicionActiva(curso).estado) }}
              </q-badge>
            </div>
          </q-card-section>

          <!-- Acciones -->
          <q-separator dark />
          <q-card-actions align="right" class="q-gutter-sm acciones-card">
            <!-- Ver curso -->
            <q-btn
              color="orange-10"
              icon="visibility"
              label="Ver curso"
              dense
              class="btn-accion"
              @click="verCurso(curso)"
            />

            <!-- 🧩 Vista PUBLICACIÓN -->
            <template v-if="tipoVista === 'publicacion'">
              <!-- si está en flujo de edición, NO se muestra aquí (por el filtro) -->
              <template v-if="!tieneEdicionEnCurso(curso)">
                <!-- 🟡 Borrador -->
                <template v-if="curso.estado === 'borrador'">
                  <q-btn
                    color="amber-5"
                    icon="edit"
                    label="Editar"
                    dense
                    class="btn-accion"
                    @click="editarCurso(curso)"
                  />
                  <q-btn
                    color="orange-5"
                    icon="send"
                    label="Enviar a revisión"
                    dense
                    class="btn-accion"
                    @click="enviarRevision(curso)"
                  />
                </template>

                <!-- 🔵 En revisión -->
                <template v-else-if="curso.estado === 'en_revision'">
                  <q-btn
                    color="blue-5"
                    icon="hourglass_top"
                    label="En revisión"
                    flat
                    disable
                    class="btn-accion"
                  />
                </template>

                <!-- 🟠 Oferta Enviada -->
                <template v-else-if="curso.estado === 'oferta_enviada'">
                  <q-btn
                    color="deep-orange-4"
                    icon="visibility"
                    label="Ver oferta"
                    dense
                    class="btn-accion"
                    @click="verOferta(curso)"
                  />
                </template>

                <!-- 🟢 Publicado + solicitar edición -->
                <template v-else-if="curso.estado === 'publicado'">
                  <q-btn
                    color="blue-1"
                    icon="school"
                    label="Publicado"
                    flat
                    class="btn-accion"
                  />
                  <q-btn
                    v-if="!tieneEdicionEnCurso(curso)"
                    color="secondary"
                    icon="edit"
                    label="Solicitar edición"
                    dense
                    class="btn-accion"
                    @click="abrirDialogoEdicion(curso)"
                  />
                </template>

                <!-- 🔴 Rechazado -->
                <template v-else-if="curso.estado === 'rechazado'">
                  <q-btn
                    color="red-5"
                    icon="send"
                    label="Volver a enviar"
                    dense
                    class="btn-accion"
                    @click="volverAEnviar(curso)"
                  />
                </template>
              </template>
            </template>

            <!-- 🧩 Vista EDICIÓN -->
            <template v-else>
              <template v-if="getEdicionActiva(curso)">
                <!-- Pendiente -->
                <q-btn
                  v-if="getEdicionActiva(curso).estado === 'pendiente'"
                  color="secondary"
                  icon="hourglass_empty"
                  label="Solicitud pendiente"
                  flat
                  disable
                  class="btn-accion"
                />

                <!-- En revisión -->
                <q-btn
                  v-else-if="getEdicionActiva(curso).estado === 'en_revision'"
                  color="blue-5"
                  icon="hourglass_top"
                  label="En revisión"
                  flat
                  disable
                  class="btn-accion"
                />

                <!-- En edición → botón Finalizar edición -->
                <q-btn
                  v-else-if="getEdicionActiva(curso).estado === 'en_edicion'"
                  color="positive"
                  icon="done_all"
                  label="Finalizar edición"
                  dense
                  class="btn-accion"
                  @click="finalizarEdicion(curso)"
                />
              </template>
            </template>

            <!-- 💬 Mostrar botón de comentarios si existen observaciones -->
            <q-btn
              v-if="curso.tieneObservaciones"
              color="indigo-4"
              icon="comment"
              label="Ver comentarios"
              dense
              class="btn-accion"
              @click="verComentarios(curso)"
            />
          </q-card-actions>
        </q-card>
      </div>
    </div>

    <!-- 💬 Diálogo observaciones -->
    <q-dialog v-model="dialogObservaciones" persistent>
      <q-card style="min-width: 600px; max-width: 750px">
        <q-card-section class="bg-primary text-white">
          <div class="text-h6">Historial de observaciones</div>
        </q-card-section>

        <q-card-section v-if="observaciones.length > 0" class="bg-grey-2">
          <div
            v-for="obs in observaciones"
            :key="obs.idobservacion"
            class="q-pa-md q-mb-md rounded-borders"
            style="background-color: #f0f2f5; border-left: 5px solid #1976d2"
          >
            <div class="row items-center justify-between q-mb-xs">
              <div class="row items-center">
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
                      : 'primary'
                  "
                  size="18px"
                  class="q-mr-xs"
                />
                <span class="text-weight-bold text-primary">
                  {{
                    obs.usuario
                      ? `${obs.usuario.nombres || ""} ${
                          obs.usuario.apellidos || ""
                        }`.trim()
                      : obs.tipo === "contraoferta"
                      ? "Profesor"
                      : "Administrador"
                  }}
                </span>
              </div>
              <div class="text-grey text-caption flex items-center">
                <q-icon name="event" size="16px" class="q-mr-xs" />
                {{ obs.created_at ? formatDate(obs.created_at) : "Sin fecha" }}
              </div>
            </div>

            <q-separator />

            <div class="q-mt-sm text-body1">
              <q-icon name="chat" size="16px" class="q-mr-xs text-primary" />
              {{ obs.comentario }}
            </div>

            <div class="q-mt-sm">
              <q-badge
                :color="
                  obs.tipo === 'rechazo'
                    ? 'negative'
                    : obs.tipo === 'contraoferta'
                    ? 'amber'
                    : 'primary'
                "
                class="text-white"
              >
                {{
                  obs.tipo === "rechazo"
                    ? "Rechazo"
                    : obs.tipo === "contraoferta"
                    ? "Contraoferta"
                    : obs.tipo === "revision"
                    ? "Revisión"
                    : "Sistema"
                }}
              </q-badge>
            </div>
          </div>
        </q-card-section>

        <q-card-section v-else>
          <div class="text-grey text-center q-mt-md">
            No hay observaciones registradas.
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cerrar" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- 💼 Diálogo oferta -->
    <q-dialog v-model="dialogOferta" persistent>
      <q-card style="min-width: 550px; max-width: 700px">
        <q-card-section class="bg-primary text-white">
          <div class="text-h6">Oferta de Licencia</div>
        </q-card-section>

        <q-card-section v-if="oferta" class="text-body1">
          <div class="text-subtitle2 q-mb-sm">
            <b>Curso:</b> {{ cursoSeleccionado?.nombre }}
          </div>
          <div><b>Duración:</b> {{ oferta.duracion_meses }} meses</div>
          <div><b>Precio por clase:</b> {{ oferta.tarifa_por_clase }} Bs</div>
          <div><b>Precio por mes:</b> {{ oferta.tarifa_por_mes }} Bs</div>
          <div class="q-mt-sm text-bold text-primary text-h6">
            💰 Total: {{ oferta.costo }} Bs
          </div>
        </q-card-section>

        <q-separator />
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat label="Cerrar" v-close-popup />
          <q-btn
            color="negative"
            label="Rechazar con comentario"
            icon="close"
            outline
            @click="abrirDialogoContraoferta"
          />
          <q-btn
            color="positive"
            label="Aceptar Oferta"
            icon="check_circle"
            @click="aceptarOferta"
            :loading="loading"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- 💬 Diálogo contraoferta -->
    <q-dialog v-model="dialogContraoferta" persistent>
      <q-card style="min-width: 450px; max-width: 600px">
        <q-card-section class="bg-negative text-white">
          <div class="text-h6">Enviar contraoferta o comentario</div>
        </q-card-section>

        <q-card-section>
          <q-input
            v-model="comentarioContraoferta"
            type="textarea"
            outlined
            autogrow
            label="Escribe tus observaciones o nueva propuesta"
            counter
            maxlength="500"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancelar" v-close-popup />
          <q-btn
            color="negative"
            label="Enviar contraoferta"
            :disable="!comentarioContraoferta.trim()"
            @click="enviarContraoferta"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- ✏️ Diálogo solicitar edición -->
    <q-dialog v-model="dialogEdicion" persistent>
      <q-card style="min-width: 450px; max-width: 600px">
        <q-card-section class="bg-secondary text-white">
          <div class="text-h6">Solicitar edición del curso</div>
        </q-card-section>

        <q-card-section>
          <div class="text-subtitle2 q-mb-sm">
            Curso: {{ cursoSeleccionado?.nombre }}
          </div>
          <q-input
            v-model="motivoEdicion"
            type="textarea"
            outlined
            autogrow
            label="Explica brevemente qué deseas actualizar (opcional)"
            counter
            maxlength="500"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancelar" v-close-popup />
          <q-btn
            color="secondary"
            label="Enviar solicitud"
            :loading="loading"
            @click="enviarSolicitudEdicion"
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

// buscador por curso
const busquedaCurso = ref("");

// 💼 Oferta y observaciones
const dialogOferta = ref(false);
const oferta = ref(null);
const cursoSeleccionado = ref(null);
const dialogObservaciones = ref(false);
const observaciones = ref([]);

// 💬 Contraoferta
const dialogContraoferta = ref(false);
const comentarioContraoferta = ref("");

// ✏️ Solicitud de edición
const dialogEdicion = ref(false);
const motivoEdicion = ref("");

// 📂 Cargar cursos
async function loadCursos() {
  loading.value = true;
  try {
    const { data } = await api.get("/profesor/cursos");
    const lista = data.data || data.cursos || [];
    cursos.value = lista.map((c) => ({
      ...c,
      tieneObservaciones: c.num_observaciones > 0 || false,
    }));
  } catch {
    $q.notify({ type: "negative", message: "Error al cargar cursos" });
  } finally {
    loading.value = false;
  }
}

// helper para tomar la edición activa (snake o camel)
function getEdicionActiva(curso) {
  return curso.edicion_activa || curso.edicionActiva || null;
}

// 👉 helper: ¿tiene una edición en curso?
function tieneEdicionEnCurso(curso) {
  const edicion = getEdicionActiva(curso);
  if (!edicion) return false;
  const e = (edicion.estado || "").toLowerCase();
  return ["pendiente", "en_edicion", "en_revision"].includes(e);
}

// 🎨 Helpers estados publicación
function getColorEstado(estado) {
  return (
    {
      borrador: "orange-6",
      en_revision: "blue-6",
      oferta_enviada: "amber-7",
      publicado: "green-6",
      rechazado: "negative",
    }[estado] || "grey"
  );
}
function getLabelEstado(estado) {
  return (
    {
      borrador: "Borrador",
      en_revision: "En Revisión",
      oferta_enviada: "Oferta Enviada",
      publicado: "Publicado",
      rechazado: "Rechazado",
    }[estado] || estado
  );
}

// 🎨 Helpers estados edición
function getColorEstadoEdicion(estado) {
  const e = (estado || "").toLowerCase();
  return (
    {
      pendiente: "deep-purple-4",
      en_edicion: "deep-purple-7",
      en_revision: "indigo-5",
    }[e] || "grey"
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

// 🔍 Filtrado reactivo
const cursosFiltrados = computed(() =>
  cursos.value.filter((c) => {
    const edicion = getEdicionActiva(c);
    let matchEstado = true;

    if (tipoVista.value === "publicacion") {
      // si está en flujo de edición, no se muestra en esta vista
      if (tieneEdicionEnCurso(c)) return false;

      if (estadoFiltro.value !== "todos") {
        matchEstado = c.estado === estadoFiltro.value;
      }
    } else {
      // vista edición
      if (!edicion) return false;

      if (filtroEdicion.value !== "todas") {
        matchEstado = edicion.estado === filtroEdicion.value;
      }
    }

    // filtro por nombre de curso
    const nombre = (c.nombre || "").toLowerCase();
    const texto = busquedaCurso.value.toLowerCase();

    const matchBusqueda = !texto || nombre.includes(texto);

    return matchEstado && matchBusqueda;
  })
);

// 🎨 Helpers varios
function fixUrlCurso(curso) {
  if (curso.imagen_url) return curso.imagen_url;
  if (curso.imagen) return `http://127.0.0.1:8000/storage/${curso.imagen}`;
  return "/images/curso-placeholder.png";
}
function formatDate(dateStr) {
  if (!dateStr) return "Sin fecha";
  const fecha = new Date(dateStr);
  if (isNaN(fecha.getTime())) return "Sin fecha";
  return fecha.toLocaleDateString("es-BO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

// ⏱ Formatear duración (segundos → h:mm:ss / m:ss / Xs)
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

// 🧭 Acciones generales
function verCurso(curso) {
  router.push({
    name: "profesor-curso-detalle",
    params: { idcurso: curso.idcurso },
  });
}
function editarCurso(curso) {
  router.push({
    name: "cursos-edit",
    params: { idcurso: curso.idcurso },
  });
}

async function enviarRevision(curso) {
  try {
    await api.patch(`/profesor/cursos/${curso.idcurso}/enviar-revision`);
    $q.notify({ type: "positive", message: "Curso enviado a revisión" });
    loadCursos();
  } catch {
    $q.notify({ type: "negative", message: "Error al enviar revisión" });
  }
}

async function volverAEnviar(curso) {
  try {
    await api.patch(`/profesor/cursos/${curso.idcurso}/volver-enviar`);
    $q.notify({ type: "positive", message: "Curso reenviado a revisión" });
    loadCursos();
  } catch {
    $q.notify({ type: "negative", message: "Error al reenviar curso" });
  }
}

// 💬 Ver comentarios
async function verComentarios(curso) {
  try {
    const { data } = await api.get(`/observaciones/curso/${curso.idcurso}`);
    observaciones.value = data?.data || [];
    dialogObservaciones.value = true;
  } catch {
    $q.notify({ type: "negative", message: "Error al cargar observaciones" });
  }
}

// 💼 Ver oferta
async function verOferta(curso) {
  cursoSeleccionado.value = curso;
  try {
    const { data } = await api.get(`/profesor/cursos/${curso.idcurso}/oferta`);
    oferta.value = data.oferta || null;
    dialogOferta.value = true;
  } catch {
    $q.notify({ type: "warning", message: "No se encontró oferta" });
  }
}

// 🔹 Contraoferta
function abrirDialogoContraoferta() {
  comentarioContraoferta.value = "";
  dialogOferta.value = false;
  dialogContraoferta.value = true;
}

async function enviarContraoferta() {
  try {
    const curso = cursoSeleccionado.value;
    await api.post(`/profesor/cursos/${curso.idcurso}/rechazar-oferta`, {
      comentario: comentarioContraoferta.value,
    });
    dialogContraoferta.value = false;
    $q.notify({
      type: "negative",
      message: "Contraoferta enviada al administrador",
    });
    loadCursos();
  } catch {
    $q.notify({
      type: "negative",
      message: "Error al enviar la contraoferta",
    });
  }
}

// 🔹 Aceptar oferta (genera licencia + pago pendiente)
async function aceptarOferta() {
  $q.dialog({
    title: "Confirmar aceptación",
    message:
      "¿Deseas aceptar esta oferta? Tu curso será publicado y se generará un pago pendiente.",
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      loading.value = true;
      const curso = cursoSeleccionado.value;
      await api.patch(`/profesor/cursos/${curso.idcurso}/aceptar-oferta`);
      dialogOferta.value = false;
      $q.notify({
        type: "positive",
        message:
          "✅ Oferta aceptada. Se generó la licencia y tu pago pendiente.",
      });
      loadCursos();
    } catch {
      $q.notify({
        type: "negative",
        message: "❌ Error al aceptar la oferta. Intenta nuevamente.",
      });
    } finally {
      loading.value = false;
    }
  });
}

// ✏️ Solicitud de edición
function abrirDialogoEdicion(curso) {
  cursoSeleccionado.value = curso;
  motivoEdicion.value = "";
  dialogEdicion.value = true;
}

async function enviarSolicitudEdicion() {
  if (!cursoSeleccionado.value) return;

  try {
    loading.value = true;
    const id = cursoSeleccionado.value.idcurso;

    await api.post(`/profesor/cursos/${id}/solicitar-edicion`, {
      motivo: motivoEdicion.value || null,
    });

    dialogEdicion.value = false;
    $q.notify({
      type: "positive",
      message: "Solicitud de edición enviada al administrador.",
    });
    loadCursos();
  } catch (error) {
    const msg =
      error?.response?.data?.message ||
      "Error al enviar la solicitud de edición";
    $q.notify({ type: "negative", message: msg });
  } finally {
    loading.value = false;
  }
}

// ✅ Finalizar edición (profesor termina de editar)
async function finalizarEdicion(curso) {
  const edicion = getEdicionActiva(curso);
  if (!edicion) return;

  $q.dialog({
    title: "Finalizar edición",
    message:
      "¿Confirmas que has terminado de editar este curso? Se enviará para revisión/publicación.",
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      loading.value = true;
      await api.patch(`/profesor/curso-ediciones/${edicion.id}/finalizar`);

      $q.notify({
        type: "positive",
        message: "Edición finalizada. Los cambios serán procesados.",
      });

      await loadCursos();
    } catch (error) {
      $q.notify({
        type: "negative",
        message: "Error al finalizar la edición del curso.",
      });
    } finally {
      loading.value = false;
    }
  });
}

onMounted(loadCursos);
</script>

<style scoped>
.licencia-page {
  min-height: 100vh;
  background-color: #111836;
  background-image: radial-gradient(circle at 20% 20%, #19193b, #111836 80%);
  background-repeat: no-repeat;
  background-attachment: fixed;
  position: relative;
  overflow: hidden;
}
.licencia-page::before,
.licencia-page::after {
  content: "";
  position: fixed;
  width: 480px;
  height: 480px;
  border-radius: 50%;
  filter: blur(18px);
  opacity: 0.42;
  mix-blend-mode: screen;
  pointer-events: none;
  z-index: 0;
  animation: licenciaGlow 20s ease-in-out infinite alternate;
}
.licencia-page::before {
  top: -18%;
  left: -15%;
  background: radial-gradient(circle, rgba(184, 58, 45, 1), transparent 65%);
}
.licencia-page::after {
  bottom: -18%;
  right: -15%;
  background: radial-gradient(
    circle,
    rgba(120, 170, 255, 0.9),
    transparent 65%
  );
  animation-duration: 24s;
}
@keyframes licenciaGlow {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(35px, -25px, 0) scale(1.05);
  }
  100% {
    transform: translate3d(-30px, 30px, 0) scale(1.02);
  }
}
.titulo-licencia {
  font-size: 2rem;
  font-weight: 800;
  text-align: center;
  background: linear-gradient(90deg, #f1604d, #ff5347, #ff6b6b, #b83a2d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 14px rgba(0, 0, 0, 0.7);
  position: relative;
  z-index: 2;
}

/* Card y toggles como en el admin */
.bg-card-filtros {
  background: rgba(16, 20, 48, 0.96);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(10px);
  color: #fff;
}
.estado-toggle {
  background: rgba(5, 7, 25, 0.95);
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
  background: #2196f3;
  color: #ffffff;
  box-shadow: 0 0 12px rgba(33, 150, 243, 0.6);
}

/* Cards de cursos */
.licencia-card {
  background: rgba(25, 25, 59, 0.96);
  border-radius: 18px;
  color: #ecf0f1;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.65);
  position: relative;
  z-index: 2;
}
.hover-card {
  transition: transform 0.2s, box-shadow 0.2s;
}
.hover-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 20px 45px rgba(0, 0, 0, 0.85);
}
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
}
.curso-overlay {
  position: absolute;
  top: 10px;
  left: 10px;
}
.estado-badge {
  font-size: 0.78rem;
  padding: 4px 10px;
  border-radius: 999px;
}
.curso-titulo-card {
  font-size: 1.1rem;
  font-weight: 700;
  color: #ffffff;
  display: flex;
  align-items: center;
}
.curso-titulo-card span {
  line-height: 1.2;
}
.detalle-linea {
  display: flex;
  align-items: center;
  margin-top: 4px;
}
.detalle-label {
  font-weight: 600;
  font-size: 0.95rem;
  color: #f1f1f1;
  margin-right: 4px;
}
.detalle-value {
  font-size: 0.95rem;
  color: #d0d7ff;
}
.acciones-card {
  background: rgba(0, 0, 0, 0.2);
}
.btn-accion {
  border-radius: 999px;
  font-weight: 600;
}
.rounded-borders {
  border-radius: 12px;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
:deep(.q-inner-loading) {
  background-color: rgba(5, 10, 30, 0.9) !important;
}
</style>

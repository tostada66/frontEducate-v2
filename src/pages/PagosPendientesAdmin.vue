<template>
  <q-page class="pagos-profesores-page q-pa-none">
    <!-- 🌌 Fondo animado -->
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
      <!-- 🔹 Encabezado -->
      <div class="row items-center justify-between q-mb-md">
        <div class="titulo-luminoso">
          {{
            modoVista === "pendientes"
              ? "Pagos Pendientes a Profesores"
              : "Pagos Completados"
          }}
        </div>

        <!-- 🟢 Toggle vista -->
        <div class="row items-center q-gutter-sm">
          <q-btn
            color="green-5"
            glossy
            icon="file_download"
            label="Exportar Excel"
            @click="exportToExcel"
          />
          <q-btn-toggle
            v-model="modoVista"
            rounded
            unelevated
            glossy
            toggle-color="amber-4"
            color="white"
            text-color="black"
            :options="[
              {
                label: 'Pendientes',
                value: 'pendientes',
                icon: 'hourglass_empty',
              },
              { label: 'Pagados', value: 'pagados', icon: 'paid' },
            ]"
            @update:model-value="loadPagos"
          />
        </div>
      </div>

      <!-- 🔍 Buscador + refrescar -->
      <div class="row justify-between items-center q-mb-md q-col-gutter-md">
        <q-input
          v-model="filtro"
          label="Buscar por profesor..."
          dense
          outlined
          dark
          rounded
          color="white"
          debounce="300"
          clearable
          class="col-12 col-md-4"
        >
          <template #prepend><q-icon name="search" /></template>
        </q-input>

        <q-btn
          color="primary"
          icon="refresh"
          label="Actualizar"
          @click="loadPagos"
          :loading="loading"
          glossy
        />
      </div>

      <!-- 📋 Tabla -->
      <q-card flat bordered class="shadow-4 bg-card">
        <q-table
          :rows="pagosFiltrados"
          :columns="columns"
          row-key="idpago"
          :loading="loading"
          flat
          bordered
          separator="horizontal"
          no-data-label="No hay registros en esta categoría"
          :pagination="{ rowsPerPage: 5 }"
        >
          <!-- ✅ Estado con color -->
          <template #body-cell-estado="props">
            <q-td :props="props" align="center">
              <q-chip
                :color="getEstadoColor(props.row.estado)"
                text-color="white"
                dense
                class="text-weight-bold"
              >
                {{ props.row.estado.toUpperCase() }}
              </q-chip>
            </q-td>
          </template>

          <!-- ⚙️ Acciones -->
          <template #body-cell-acciones="props">
            <q-td :props="props" align="center">
              <div class="row justify-center q-gutter-sm">
                <!-- 🟢 Botón PAGAR -->
                <q-btn
                  v-if="
                    modoVista === 'pendientes' &&
                    props.row.estado === 'pendiente'
                  "
                  color="positive"
                  label="Pagar"
                  icon="payments"
                  glossy
                  unelevated
                  @click="abrirDialogoPago(props.row)"
                >
                  <q-tooltip>Registrar pago y generar factura</q-tooltip>
                </q-btn>

                <!-- 📄 Botón VER FACTURA -->
                <q-btn
                  v-if="modoVista === 'pagados' && props.row.factura?.idfactura"
                  color="amber-5"
                  label="Factura"
                  icon="receipt_long"
                  glossy
                  unelevated
                  @click="goFactura(props.row.factura.idfactura)"
                >
                  <q-tooltip>Ver factura generada</q-tooltip>
                </q-btn>
              </div>
            </q-td>
          </template>
        </q-table>
      </q-card>
    </div>

    <!-- 💳 Modal confirmar pago -->
    <q-dialog v-model="dialogPago">
      <q-card style="min-width: 400px" class="bg-card">
        <!-- Encabezado -->
        <q-card-section class="bg-positive text-white">
          <div class="text-h6">Confirmar Pago al Profesor</div>
        </q-card-section>

        <!-- Contenido -->
        <q-card-section class="text-white">
          <div class="q-mb-xs">
            <b>Profesor:</b>
            {{ pagoSeleccionado?.profesor?.usuario?.nombres || "Desconocido" }}
            {{ pagoSeleccionado?.profesor?.usuario?.apellidos || "" }}
          </div>
          <div class="q-mb-xs">
            <b>Monto:</b> {{ pagoSeleccionado?.monto }} Bs
          </div>
          <div>
            <b>Curso:</b>
            {{ pagoSeleccionado?.licencia?.curso?.nombre || "Sin curso" }}
          </div>

          <q-separator class="q-my-md" color="grey-8" />

          <q-select
            v-model="metodoPago"
            :options="metodosPago"
            label="Método de Pago"
            option-label="nombre"
            option-value="idtipo_pago"
            outlined
            dense
            emit-value
            map-options
            clearable
            behavior="menu"
            :loading="loadingMetodos"
            dark
            color="white"
          >
            <template #no-option>
              <q-item>
                <q-item-section class="text-grey-5">
                  No hay métodos de pago disponibles
                </q-item-section>
              </q-item>
            </template>
          </q-select>

          <q-input
            v-if="metodoPago"
            v-model="referencia"
            label="Referencia / Código (opcional)"
            outlined
            dense
            dark
            color="white"
            class="q-mt-md"
          />
        </q-card-section>

        <!-- Acciones -->
        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="grey-4" v-close-popup />
          <q-btn
            color="positive"
            label="Confirmar Pago"
            icon="check"
            :loading="loadingPago"
            @click="confirmarPago"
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
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const $q = useQuasar();
const router = useRouter();

const pagos = ref([]);
const loading = ref(false);
const filtro = ref("");
const dialogPago = ref(false);
const pagoSeleccionado = ref(null);
const metodoPago = ref(null);
const referencia = ref("");
const loadingPago = ref(false);
const modoVista = ref("pendientes");
const metodosPago = ref([]);
const loadingMetodos = ref(false);

// 📋 Columnas de tabla
const columns = [
  {
    name: "idpago",
    label: "ID",
    field: "idpago",
    align: "left",
    sortable: true,
  },
  {
    name: "profesor",
    label: "Profesor",
    field: (row) =>
      row.profesor?.usuario?.nombres
        ? `${row.profesor.usuario.nombres} ${row.profesor.usuario.apellidos}`
        : "Desconocido",
    sortable: true,
  },
  { name: "monto", label: "Monto (Bs)", field: "monto", align: "right" },
  { name: "estado", label: "Estado", align: "center", field: "estado" },
  {
    name: "fecha_generacion",
    label: "Fecha Generación",
    field: (row) => formatearFecha(row.fecha_generacion),
    align: "center",
  },
  { name: "acciones", label: "Acciones", align: "center" },
];

// 🎨 Colores por estado
function getEstadoColor(estado) {
  switch (estado) {
    case "pagado":
      return "green-6";
    case "pendiente":
      return "orange-6";
    case "cancelado":
      return "red-6";
    default:
      return "grey-6";
  }
}

// 🔄 Cargar pagos según vista
async function loadPagos() {
  loading.value = true;
  try {
    const endpoint =
      modoVista.value === "pendientes"
        ? "/admin/pagos-profesores/pendientes"
        : "/admin/pagos-profesores";

    const { data } = await api.get(endpoint);
    pagos.value =
      modoVista.value === "pagados"
        ? (data.data || []).filter((p) => p.estado === "pagado")
        : data.data || [];
  } catch {
    $q.notify({ type: "negative", message: "Error al cargar pagos" });
  } finally {
    loading.value = false;
  }
}

// 🔄 Cargar métodos de pago desde la BD
async function loadMetodosPago() {
  loadingMetodos.value = true;
  try {
    const { data } = await api.get("/admin/pagos-profesores/metodos-pago");
    metodosPago.value = data.data || [];
  } catch {
    $q.notify({ type: "negative", message: "Error al cargar métodos de pago" });
  } finally {
    loadingMetodos.value = false;
  }
}

// 🔍 Filtrado
const pagosFiltrados = computed(() =>
  pagos.value.filter((p) =>
    filtro.value
      ? (p.profesor?.usuario?.nombres || "")
          .toLowerCase()
          .includes(filtro.value.toLowerCase())
      : true
  )
);

// 💬 Abrir modal de pago
function abrirDialogoPago(pago) {
  pagoSeleccionado.value = pago;
  metodoPago.value = null;
  referencia.value = "";
  dialogPago.value = true;
  loadMetodosPago();
}

// 💳 Confirmar pago
async function confirmarPago() {
  if (!pagoSeleccionado.value || !metodoPago.value) {
    return $q.notify({
      type: "warning",
      message: "Selecciona un método de pago antes de confirmar.",
    });
  }
  loadingPago.value = true;
  try {
    await api.patch(
      `/admin/pagos-profesores/${pagoSeleccionado.value.idpago}/confirmar`,
      {
        idtipo_pago: metodoPago.value,
        referencia: referencia.value,
      }
    );
    $q.notify({ type: "positive", message: "Pago confirmado correctamente" });
    dialogPago.value = false;
    loadPagos();
  } catch {
    $q.notify({ type: "negative", message: "Error al confirmar el pago" });
  } finally {
    loadingPago.value = false;
  }
}

// 🧾 Ir a factura
function goFactura(idfactura) {
  router.push({ name: "factura", params: { id: idfactura } });
}

// 📅 Formatear fecha
function formatearFecha(fecha) {
  if (!fecha) return "-";
  const d = new Date(fecha);
  return `${String(d.getDate()).padStart(2, "0")}/${String(
    d.getMonth() + 1
  ).padStart(2, "0")}/${d.getFullYear()}`;
}

// 💾 Exportar a Excel
function exportToExcel() {
  if (!pagosFiltrados.value.length) {
    return $q.notify({
      type: "warning",
      message: "No hay datos para exportar.",
    });
  }

  const dataToExport = pagosFiltrados.value.map((p) => ({
    ID: p.idpago,
    Profesor:
      `${p.profesor?.usuario?.nombres || ""} ${
        p.profesor?.usuario?.apellidos || ""
      }` || "Desconocido",
    Monto: `${p.monto} Bs`,
    Estado: p.estado.toUpperCase(),
    "Fecha Generación": formatearFecha(p.fecha_generacion),
  }));

  const ws = XLSX.utils.json_to_sheet(dataToExport);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Pagos");
  const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  saveAs(new Blob([buf]), "Pagos_Profesores.xlsx");

  $q.notify({
    type: "positive",
    message: "Archivo Excel exportado con éxito.",
  });
}

onMounted(loadPagos);
</script>

<style lang="scss" scoped>
// 🎨 Paleta
$primary: #b83a2d;
$accent: #ff6b6b;
$bg-dark: #111836;
$bg-card: #19193b;

/* 🌌 Fondo general */
.pagos-profesores-page {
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
  font-size: 1.6rem;
  font-weight: 800;
  background: linear-gradient(90deg, #ffe0cc, #ffb199, #fff176);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 25px rgba(255, 193, 158, 0.7);
}

/* Card / tabla */
.bg-card {
  background: rgba($bg-card, 0.95);
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(10px);
  color: #fff;
}

.q-table {
  border-radius: 14px;
  overflow: hidden;
}

/* Ajustes pequeños */
.q-chip {
  font-size: 0.75rem;
}
</style>

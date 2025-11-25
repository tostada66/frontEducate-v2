<template>
  <q-page class="facturas-page q-pa-lg">
    <!-- 🔹 Encabezado -->
    <div class="fact-header row items-center justify-between q-mb-lg">
      <div class="fact-title-block">
        <div class="fact-title-row">
          <span class="fact-title-icon">
            {{ isAdmin ? "" : isProfessor ? "" : "" }}
          </span>
          <span class="fact-title-text">
            {{
              isAdmin
                ? "Historial General de Facturas"
                : isProfessor
                ? "Pagos Recibidos"
                : "Mis Facturas de Suscripción"
            }}
          </span>
        </div>
        <div class="fact-subtitle">
          {{
            isAdmin
              ? "Revisa todos los movimientos de pagos y suscripciones del sistema."
              : isProfessor
              ? "Consulta tus cobros por cursos y licencias dictadas."
              : "Consulta el detalle de tus pagos y renovaciones de planes."
          }}
        </div>
      </div>

      <div class="row items-center q-gutter-sm fact-actions">
        <!-- 🔹 Filtro solo visible para admin -->
        <q-select
          v-if="isAdmin"
          outlined
          dense
          :options="filtrosAdmin"
          v-model="filtroTipo"
          class="filtro-admin"
          label="Filtrar por usuario"
          emit-value
          map-options
        />

        <!-- ✅ Botón Excel solo para Admin -->
        <q-btn
          v-if="isAdmin"
          class="btn-excel"
          icon="file_download"
          label="Exportar Excel"
          @click="exportToExcel"
        />
      </div>
    </div>

    <!-- 🧾 Tabla -->
    <q-card
      v-if="facturasFiltradas.length"
      flat
      bordered
      class="fact-card shadow-4"
    >
      <q-table
        :rows="facturasFiltradas"
        :columns="columns"
        row-key="idfactura"
        separator="horizontal"
        :pagination="{ rowsPerPage: 6 }"
        class="fact-table"
      >
        <!-- Tipo -->
        <template v-slot:body-cell-tipo="props">
          <q-td :props="props">
            <q-chip
              dense
              :color="colorTipo(props.row.tipo)"
              text-color="white"
              class="chip-tipo"
            >
              {{ textoTipo(props.row.tipo) }}
            </q-chip>
          </q-td>
        </template>

        <!-- Usuario (solo admin) -->
        <template v-if="isAdmin" v-slot:body-cell-usuario="props">
          <q-td :props="props">
            <div class="row items-center">
              <q-avatar size="32px" class="q-mr-sm">
                <img :src="getFotoUsuario(props.row)" alt="Foto" />
              </q-avatar>
              <span class="usuario-text">
                {{ getNombreUsuario(props.row) }}
              </span>
            </div>
          </q-td>
        </template>

        <!-- Detalle (Plan o Curso) -->
        <template v-slot:body-cell-detalle="props">
          <q-td :props="props">
            {{
              props.row.tipo === "suscripcion"
                ? props.row.plan?.nombre || "Plan no disponible"
                : props.row.pago_profesor?.licencia?.curso?.nombre ||
                  props.row.licencia?.curso?.nombre ||
                  "—"
            }}
          </q-td>
        </template>

        <!-- Total -->
        <template v-slot:body-cell-total="props">
          <q-td :props="props" class="text-bold text-positive total-cell">
            Bs. {{ props.row.total }}
          </q-td>
        </template>

        <!-- Estado -->
        <template v-slot:body-cell-estado="props">
          <q-td :props="props">
            <q-chip
              dense
              :color="props.row.estado === 'pagada' ? 'green' : 'orange'"
              text-color="white"
              class="chip-estado"
            >
              {{ props.row.estado?.toUpperCase() }}
            </q-chip>
          </q-td>
        </template>

        <!-- Fecha -->
        <template v-slot:body-cell-fecha="props">
          <q-td :props="props">
            {{ formatFecha(props.row.fecha) }}
          </q-td>
        </template>

        <!-- Acciones -->
        <template v-slot:body-cell-acciones="props">
          <q-td :props="props" class="text-center acciones-cell">
            <q-btn
              flat
              round
              class="btn-accion ver-btn"
              icon="visibility"
              @click="goFactura(props.row.idfactura)"
            >
              <q-tooltip>Ver Detalle</q-tooltip>
            </q-btn>
            <q-btn
              flat
              round
              class="btn-accion pdf-btn"
              icon="picture_as_pdf"
              @click="downloadPDF(props.row.idfactura)"
            >
              <q-tooltip>Descargar PDF</q-tooltip>
            </q-btn>
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- 📭 Sin resultados -->
    <div v-else class="fact-empty text-center q-mt-lg">
      <q-icon name="info" size="32px" class="q-mb-sm" />
      <div>
        {{
          isAdmin
            ? "No existen facturas registradas."
            : isProfessor
            ? "Aún no tienes pagos registrados."
            : "Aún no tienes facturas de suscripción."
        }}
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { api } from "boot/axios";
import { useRouter } from "vue-router";
import { useAuthStore } from "stores/auth";
import { useQuasar } from "quasar";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const router = useRouter();
const $q = useQuasar();
const auth = useAuthStore();

const facturas = ref([]);
const filtroTipo = ref("todos");

// 🧠 Roles
const isAdmin = computed(() => auth.isAdmin);
const isProfessor = computed(() => auth.isProfessor);
const isStudent = computed(() => auth.isStudent);

// 🔽 Filtros admin
const filtrosAdmin = [
  { label: "Todos", value: "todos" },
  { label: "Alumnos", value: "alumnos" },
  { label: "Profesores", value: "profesores" },
];

// 🧾 Columnas
const columns = computed(() => {
  const cols = [
    { name: "tipo", label: "Tipo", align: "center" },
    {
      name: "detalle",
      label: isProfessor.value ? "Curso" : "Plan / Curso",
      align: "left",
    },
    { name: "total", label: "Total", align: "center" },
    { name: "estado", label: "Estado", align: "center" },
    { name: "fecha", label: "Fecha", align: "center" },
  ];

  if (isAdmin.value) {
    cols.splice(1, 0, { name: "usuario", label: "Usuario", align: "left" });
  }

  cols.push({ name: "acciones", label: "Acciones", align: "center" });
  return cols;
});

// 🎨 Chip colores
function colorTipo(tipo) {
  if (tipo === "suscripcion") return "primary";
  if (tipo === "pago_profesor") return "green";
  if (tipo === "licencia") return "orange";
  return "grey";
}
function textoTipo(tipo) {
  return (
    {
      suscripcion: "Suscripción",
      pago_profesor: "Pago a Profesor",
      licencia: "Licencia",
    }[tipo] || "Desconocido"
  );
}

// 👤 Nombre y foto
function getNombreUsuario(row) {
  if (row.tipo === "pago_profesor") {
    return (
      row.pago_profesor?.profesor?.usuario?.nombres +
        " " +
        row.pago_profesor?.profesor?.usuario?.apellidos || "-"
    );
  }
  return (
    row.usuario?.nombres + " " + row.usuario?.apellidos ||
    row.nombre_factura ||
    "-"
  );
}
function getFotoUsuario(row) {
  if (row.tipo === "pago_profesor") {
    return row.pago_profesor?.profesor?.usuario?.foto || "/default-user.png";
  }
  return row.usuario?.foto || "/default-user.png";
}

// 📅 Fecha
function formatFecha(fecha) {
  if (!fecha) return "—";
  return new Date(fecha).toLocaleString("es-BO", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// 🔗 Navegar
function goFactura(idfactura) {
  router.push({ name: "factura", params: { id: idfactura } });
}

// 📥 Descargar PDF
async function downloadPDF(idfactura) {
  try {
    const response = await api.get(`/facturas/${idfactura}/pdf`, {
      responseType: "blob",
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `factura_${idfactura}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (err) {
    console.error("❌ Error descargando PDF:", err);
  }
}

// 🔄 Cargar facturas
async function loadFacturas() {
  try {
    const { data } = await api.get("/facturas");
    facturas.value = data.data || [];
  } catch (err) {
    console.error("❌ Error cargando facturas:", err);
  }
}

// 📊 Filtrar
const facturasFiltradas = computed(() => {
  if (!isAdmin.value) return facturas.value;
  if (filtroTipo.value === "profesores") {
    return facturas.value.filter((f) => f.tipo === "pago_profesor");
  }
  if (filtroTipo.value === "alumnos") {
    return facturas.value.filter((f) =>
      ["suscripcion", "licencia"].includes(f.tipo)
    );
  }
  return facturas.value;
});

// ✅ Exportar Excel (solo admin)
async function exportToExcel() {
  try {
    const dataToExport = facturasFiltradas.value.map((f) => ({
      Tipo: textoTipo(f.tipo),
      Usuario: getNombreUsuario(f),
      Detalle:
        f.tipo === "suscripcion"
          ? f.plan?.nombre || "—"
          : f.pago_profesor?.licencia?.curso?.nombre ||
            f.licencia?.curso?.nombre ||
            "—",
      Total: `Bs. ${f.total}`,
      Estado: f.estado?.toUpperCase(),
      Fecha: formatFecha(f.fecha),
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Facturas");

    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([buf], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
    });
    saveAs(blob, "Historial_Facturas.xlsx");

    $q.notify({
      type: "positive",
      message: "Archivo Excel exportado correctamente 📊",
    });
  } catch (error) {
    console.error("❌ Error exportando Excel:", error);
    $q.notify({ type: "negative", message: "Error al exportar Excel" });
  }
}

onMounted(loadFacturas);
</script>

<style scoped>
/* 🎨 Fondo general con gradiente y movimiento suave */
.facturas-page {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  background: radial-gradient(circle at 20% 0%, #20104a, #050417 70%);
  background-size: 140% 140%;
  animation: factBgShift 28s ease-in-out infinite;
}

/* “luces” de color */
.facturas-page::before,
.facturas-page::after {
  content: "";
  position: fixed;
  border-radius: 50%;
  filter: blur(30px);
  mix-blend-mode: screen;
  opacity: 0.75;
  z-index: 0;
}

.facturas-page::before {
  width: 420px;
  height: 420px;
  top: -120px;
  right: -140px;
  background: radial-gradient(
    circle,
    rgba(255, 107, 107, 0.7),
    transparent 70%
  );
}

.facturas-page::after {
  width: 380px;
  height: 380px;
  bottom: -150px;
  left: -120px;
  background: radial-gradient(
    circle,
    rgba(255, 177, 66, 0.65),
    transparent 70%
  );
}

/* Contenido por encima del fondo */
.fact-header,
.fact-card,
.fact-empty {
  position: relative;
  z-index: 1;
}

/* Encabezado */
.fact-header {
  color: #f5f7ff;
}

.fact-title-block {
  max-width: 520px;
}

.fact-title-row {
  display: flex;
  text-align: center;

  gap: 10px;
  font-size: 2.1rem;
  font-weight: 800;
  color: #f0642d;
  text-shadow: 0 4px 10px rgba(0, 0, 0, 0.6);
}

.fact-title-icon {
  font-size: 2.3rem;
}

.fact-title-text {
  letter-spacing: 0.6px;
}

.fact-subtitle {
  margin-top: 4px;
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.85);
}

.fact-actions {
  z-index: 1;
}

/* Filtro admin */
.filtro-admin :deep(.q-field__control) {
  border-radius: 999px;
  background: rgba(10, 9, 32, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
.filtro-admin :deep(.q-field__native),
.filtro-admin :deep(.q-field__label) {
  color: #f5f7ff;
}

/* Botón Excel */
.btn-excel {
  border-radius: 999px;
  padding: 6px 18px;
  font-weight: 600;
  text-transform: none;
  background: linear-gradient(135deg, #2ecc71, #27ae60) !important;
  box-shadow: 0 10px 24px rgba(39, 174, 96, 0.7);
  color: #ffffff !important;
}

/* Tarjeta / tabla */
.fact-card {
  max-width: 1150px;
  margin: 0 auto;
  border-radius: 20px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.98);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
}

:deep(.fact-table) {
  font-size: 0.95rem;
}

/* Encabezado tabla */
:deep(.fact-table thead tr:first-child th) {
  background: linear-gradient(90deg, #351c7af5, #5c2ccaa8);
  color: #ffffff;
  font-weight: 700;
  font-size: 0.98rem;
  border-bottom: none;
}

/* Cuerpo tabla */
:deep(.fact-table tbody td) {
  background-color: #ffffff;
  color: #44485a !important;
  font-size: 0.96rem;
}

/* Zebra */
:deep(.fact-table tbody tr:nth-child(even) td) {
  background-color: #fff8f4;
}

/* Hover */
:deep(.fact-table tbody tr:hover td) {
  background-color: #ffe2cf;
}

/* Pie tabla */
:deep(.fact-table .q-table__bottom) {
  background: #ffffff;
  color: #6d6d7a;
  font-size: 0.85rem;
}

/* Chips y celdas */
.chip-tipo {
  font-weight: 600;
}

.chip-estado {
  font-weight: 600;
}

.total-cell {
  font-size: 1rem;
}

/* Usuario */
.usuario-text {
  font-weight: 600;
}

/* Botones de acciones */
.btn-accion {
  margin: 0 2px;
}
.ver-btn {
  color: #4a69ff !important;
}
.pdf-btn {
  color: #e53935 !important;
}

/* Mensaje vacío */
.fact-empty {
  color: #f5f7ff;
  font-size: 1rem;
}

/* Animación fondo */
@keyframes factBgShift {
  0% {
    background-position: 0% 0%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 0%;
  }
}
</style>

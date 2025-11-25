<template>
  <q-page class="hist-page q-pa-lg">
    <!-- Título -->
    <div class="hist-header q-mb-lg">
      <div class="hist-title-row">
        <span class="hist-title-text">Historial de Suscripciones</span>
      </div>
      <div class="hist-subtitle">
        Consulta el estado y las fechas de tus planes activos y expirados.
      </div>
    </div>

    <!-- Si hay suscripciones -->
    <q-card
      v-if="subscriptions.length"
      flat
      bordered
      class="hist-card shadow-4"
    >
      <q-table
        :rows="subscriptions"
        :columns="columns"
        row-key="idsus"
        flat
        bordered
        separator="horizontal"
        :pagination="{ rowsPerPage: 5 }"
        class="hist-table"
      >
        <!-- Estado con chip -->
        <template v-slot:body-cell-estado="props">
          <q-td :props="props">
            <q-chip
              :color="getEstadoColor(props.row.estado)"
              text-color="white"
              dense
              class="estado-chip"
            >
              {{
                props.row.estado == 1 ||
                props.row.estado === true ||
                props.row.estado === "ACTIVA"
                  ? "ACTIVA"
                  : "EXPIRADA"
              }}
            </q-chip>
          </q-td>
        </template>

        <!-- Plan -->
        <template v-slot:body-cell-plan="props">
          <q-td :props="props">
            {{ props.row.plan?.nombre || "—" }}
          </q-td>
        </template>

        <!-- Fechas -->
        <template v-slot:body-cell-fecha_inicio="props">
          <q-td :props="props">
            {{ formatDate(props.row.fecha_inicio) }}
          </q-td>
        </template>
        <template v-slot:body-cell-fecha_fin="props">
          <q-td :props="props">
            {{ formatDate(props.row.fecha_fin) }}
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Si no hay suscripciones -->
    <div v-else class="hist-empty text-center q-mt-lg">
      <q-icon name="info" size="32px" class="q-mb-sm" />
      <div>No tienes suscripciones registradas aún.</div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { api } from "boot/axios";

const subscriptions = ref([]);

// columnas de la tabla
const columns = [
  { name: "plan", label: "Plan", align: "left", field: "plan" },
  { name: "estado", label: "Estado", align: "center", field: "estado" },
  {
    name: "fecha_inicio",
    label: "Fecha inicio",
    align: "center",
    field: "fecha_inicio",
  },
  {
    name: "fecha_fin",
    label: "Fecha fin",
    align: "center",
    field: "fecha_fin",
  },
];

// helpers
function getEstadoColor(estado) {
  return estado == 1 || estado === true || estado === "ACTIVA"
    ? "green"
    : "red";
}

function formatDate(date) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("es-BO");
}

// cargar historial desde backend
async function loadHistorial() {
  try {
    const { data } = await api.get("/suscripciones");
    subscriptions.value = data;
  } catch (err) {
    console.error("❌ Error cargando historial:", err);
  }
}

onMounted(() => {
  loadHistorial();
});
</script>

<style scoped>
/* 🎆 Fondo general dinámico con orbes en movimiento */
.hist-page {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  color: #f5f7ff;

  /* gradiente base (mismos colores que el resto) */
  background: radial-gradient(circle at 0% 0%, #20104a, #050417 65%);
  background-size: 140% 140%;
  animation: bgShift 26s ease-in-out infinite;
}

/* orbe naranja (arriba-derecha) */
.hist-page::before,
.hist-page::after {
  content: "";
  position: fixed;
  border-radius: 50%;
  filter: blur(28px);
  opacity: 0.7;
  mix-blend-mode: screen;
  z-index: 0;
}

.hist-page::before {
  width: 520px;
  height: 520px;
  top: -140px;
  right: -160px;
  background: radial-gradient(circle, rgba(255, 107, 61, 0.6), transparent 70%);
  animation: orbFloat1 22s ease-in-out infinite;
}

.hist-page::after {
  width: 420px;
  height: 420px;
  bottom: -160px;
  left: -120px;
  background: radial-gradient(circle, rgba(111, 66, 193, 0.7), transparent 70%);
  animation: orbFloat2 26s ease-in-out infinite;
}

/* Que el contenido quede por encima de los orbes */
.hist-header,
.hist-card,
.hist-empty {
  position: relative;
  z-index: 1;
}

/* Título y subtítulo */
.hist-header {
  text-align: center;
  margin-bottom: 24px;
}

.hist-title-row {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 2.1rem;
  font-weight: 800;
  color: #f06940;
  text-shadow: 0 3px 8px rgba(0, 0, 0, 0.5);
}

.hist-title-icon {
  font-size: 2.3rem;
  color: #ff684d;
}

.hist-subtitle {
  margin-top: 4px;
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.8);
}

/* Tarjeta contenedora de la tabla */
.hist-card {
  max-width: 1100px;
  margin: 0 auto;
  border-radius: 20px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.97);
  box-shadow: 0 18px 45px rgba(0, 0, 0, 0.55);
}

/* QTable */
:deep(.hist-table) {
  font-size: 0.95rem;
}

/* Encabezado de la tabla */
:deep(.hist-table thead tr:first-child th) {
  background: linear-gradient(90deg, #351c7af5, #5c2ccaa8);
  color: #ffffff;
  font-weight: 700;
  font-size: 0.98rem;
  border-bottom: none;
}

/* Celdas del cuerpo: fondo claro + texto oscuro */
:deep(.hist-table tbody td) {
  background-color: #ffffff;
  color: #4a4a5a !important;
  font-size: 0.96rem;
}

/* Zebra */
:deep(.hist-table tbody tr:nth-child(even) td) {
  background-color: #fff7f2;
}

/* Hover fila (ligero, sin matar el texto) */
:deep(.hist-table tbody tr:hover td) {
  background-color: #ffe0c7;
}

/* Chip de estado */
.estado-chip {
  font-weight: 600;
  letter-spacing: 0.3px;
}

/* Pie de tabla (paginación) */
:deep(.hist-table .q-table__bottom) {
  background: #ffffff;
  color: #6d6d7a;
  font-size: 0.85rem;
}

/* Texto cuando no hay suscripciones */
.hist-empty {
  color: #f5f7ff;
  font-size: 1rem;
}

/* Redondeo general de la tabla */
:deep(.hist-table) {
  border-radius: 20px;
}

/* 🔁 Animaciones de fondo */
@keyframes bgShift {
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

@keyframes orbFloat1 {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
    opacity: 0.7;
  }
  50% {
    transform: translate3d(-40px, 40px, 0) scale(1.08);
    opacity: 1;
  }
  100% {
    transform: translate3d(10px, -20px, 0) scale(1);
    opacity: 0.7;
  }
}

@keyframes orbFloat2 {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
    opacity: 0.65;
  }
  50% {
    transform: translate3d(35px, -35px, 0) scale(1.05);
    opacity: 0.95;
  }
  100% {
    transform: translate3d(-20px, 20px, 0) scale(1);
    opacity: 0.65;
  }
}
</style>

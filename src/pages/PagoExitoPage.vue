<template>
  <q-page class="pago-exito-page flex flex-center q-pa-lg">
    <div class="animated-bg"></div>

    <q-card class="success-card shadow-10">
      <!-- ✅ Encabezado -->
      <q-card-section class="text-center q-py-xl header-section">
        <div class="icon-wrapper">
          <q-icon name="check_circle" size="110px" color="white" />
        </div>
        <div class="text-h4 text-bold text-white q-mt-md glow-title">
          ¡Pago exitoso!
        </div>
        <div class="text-subtitle1 text-white q-mt-sm opacity-90">
          Tu suscripción al plan
          <b class="highlight">{{ factura?.plan?.nombre || "..." }}</b>
          se activó correctamente 🎉
        </div>
      </q-card-section>

      <!-- 📋 Detalles -->
      <q-card-section
        v-if="factura && factura.plan"
        class="q-pa-lg details-card"
      >
        <div class="text-h6 text-bold text-white q-mb-md">
          📋 Detalles de la suscripción
        </div>

        <q-list dense separator>
          <q-item>
            <q-item-section>Plan</q-item-section>
            <q-item-section side>
              <q-chip color="primary" text-color="white" square>
                {{ factura.plan?.nombre }}
                ({{ factura.plan?.duracion || "—" }} meses)
              </q-chip>
            </q-item-section>
          </q-item>

          <q-item>
            <q-item-section>Fecha de inicio</q-item-section>
            <q-item-section side>
              {{ formatFecha(factura.suscripcion?.fecha_inicio) }}
            </q-item-section>
          </q-item>

          <q-item>
            <q-item-section>Fecha de fin</q-item-section>
            <q-item-section side>
              {{ formatFecha(factura.suscripcion?.fecha_fin) }}
            </q-item-section>
          </q-item>

          <q-item>
            <q-item-section>Monto pagado</q-item-section>
            <q-item-section side>
              <q-badge color="cyan-7" text-color="white" align="top">
                Bs. {{ factura.total }}
              </q-badge>
            </q-item-section>
          </q-item>
        </q-list>
      </q-card-section>

      <!-- 🔘 Acciones -->
      <q-card-actions vertical align="center" class="q-pa-lg footer-actions">
        <q-btn
          label="Ir a mis cursos"
          class="btn-principal full-width q-mb-sm"
          rounded
          glossy
          size="lg"
          @click="goCursos"
        />
        <q-btn
          outline
          color="white"
          label="Ver factura completa"
          class="btn-secundario full-width"
          rounded
          size="md"
          @click="goFactura"
        />
      </q-card-actions>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { api } from "boot/axios";
import { Notify } from "quasar";
import { useSuscripcionStore } from "src/stores/suscripcion";

const router = useRouter();
const route = useRoute();
const suscripcionStore = useSuscripcionStore();

const facturaId = route.params.id;
const factura = ref(null);

async function loadFactura() {
  try {
    const { data } = await api.get(`/facturas/${facturaId}`);
    factura.value = data.data || data;
  } catch (err) {
    console.error("❌ Error cargando factura:", err);
    Notify.create({
      type: "negative",
      message: "Error cargando factura",
      caption: err.response?.data?.message || err.message,
    });
  }
}

function formatFecha(fechaStr) {
  if (!fechaStr) return "—";
  try {
    const date = new Date(fechaStr);
    if (isNaN(date)) return "—";
    return date.toLocaleDateString("es-BO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

onMounted(async () => {
  if (facturaId) await loadFactura();
  suscripcionStore.reset();
});

function goCursos() {
  router.push({ name: "estudiante-dashboard" });
}

function goFactura() {
  if (!factura.value?.idfactura) {
    Notify.create({
      type: "warning",
      message: "Factura sin ID, no se puede abrir detalle",
    });
    return;
  }
  router.push({ name: "factura", params: { id: factura.value.idfactura } });
}
</script>

<style scoped>
/* 🌌 Fondo oscuro tipo EduPlatform */
.pago-exito-page {
  background: radial-gradient(circle at 20% 20%, #19193b, #111836 80%);
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  font-family: "Poppins", sans-serif;
}

/* Luces de fondo (similares al perfil/pago QR) */
.animated-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.animated-bg::before,
.animated-bg::after {
  content: "";
  position: fixed;
  width: 520px;
  height: 520px;
  border-radius: 50%;
  filter: blur(95px);
  opacity: 0.55;
  animation: floatLights 16s ease-in-out infinite alternate;
}

.animated-bg::before {
  top: -18%;
  left: -20%;
  background: radial-gradient(circle, rgba(184, 58, 45, 1), transparent 70%);
  box-shadow: 0 0 55px rgba(184, 58, 45, 0.9);
}

.animated-bg::after {
  bottom: -15%;
  right: -18%;
  background: radial-gradient(circle, rgba(120, 170, 255, 1), transparent 70%);
  box-shadow: 0 0 70px rgba(120, 170, 255, 1);
}

@keyframes floatLights {
  0% {
    transform: translate(0, 0) scale(1);
  }
  50% {
    transform: translate(40px, -30px) scale(1.05);
  }
  100% {
    transform: translate(-30px, 30px) scale(1);
  }
}

/* 💳 Tarjeta principal tipo glass */
.success-card {
  width: 100%;
  max-width: 640px;
  border-radius: 24px;
  background: rgba(25, 25, 59, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 26px 50px rgba(0, 0, 0, 0.8);
  overflow: hidden;
  position: relative;
  z-index: 2;
  backdrop-filter: blur(18px);
}

/* ✨ Encabezado */
.header-section {
  background: linear-gradient(
    120deg,
    rgba(25, 25, 59, 0.95),
    rgba(184, 58, 45, 0.8)
  );
  border-bottom: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 0 22px rgba(255, 107, 107, 0.45);
}

/* Icono: círculo cálido, no tan chillón */
.icon-wrapper {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: radial-gradient(circle, #7be984, #3aca2d);
  box-shadow: 0 0 32px rgba(255, 140, 140, 0.75);
  animation: iconPulse 3.2s ease-in-out infinite alternate;
}

@keyframes pulse {
  from {
    transform: scale(1);
    box-shadow: 0 0 30px rgba(255, 140, 90, 0.6);
  }
  to {
    transform: scale(1.06);
    box-shadow: 0 0 55px rgba(255, 170, 120, 0.9);
  }
}

.glow-title {
  text-shadow: 0 0 15px rgba(255, 255, 255, 0.137),
    0 0 30px rgba(255, 107, 107, 0.281);
}

.highlight {
  color: #ffd6a0;
  text-shadow: 0 0 12px rgba(255, 214, 160, 0.8);
}

.opacity-90 {
  opacity: 0.9;
}

/* 📋 Detalles */
.details-card {
  background: rgba(255, 255, 255, 0.04);
  border-radius: 18px;
  backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #f4f6ff;
}

/* 🔘 Botones */
.footer-actions {
  background: transparent;
}

/* Botón principal -> degradado naranja como el resto */
.btn-principal {
  border-radius: 14px;
  color: #ffffff !important;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: linear-gradient(135deg, #ff6a3dea, #ca872ae1) !important;
  box-shadow: 0 10px 25px rgba(255, 107, 61, 0.55) !important;
  position: relative;
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.btn-principal::after {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at 10% 0,
    rgba(255, 255, 255, 0.55),
    transparent 55%
  );
  opacity: 0;
  transition: opacity 0.25s;
}

.btn-principal:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 32px rgba(255, 107, 61, 0.8) !important;
}

.btn-principal:hover::after {
  opacity: 1;
}

/* Botón secundario blanco sobre fondo dark */
.btn-secundario {
  border: 1.5px solid rgba(255, 255, 255, 0.75);
  color: #f5f7ff !important;
  font-weight: 600;
  letter-spacing: 0.4px;
  background: transparent;
  transition: background 0.25s ease, box-shadow 0.25s ease, transform 0.2s ease;
}

.btn-secundario:hover {
  background: rgba(255, 255, 255, 0.12);
  box-shadow: 0 0 20px rgba(255, 255, 255, 0.35);
  transform: translateY(-1px);
}
</style>

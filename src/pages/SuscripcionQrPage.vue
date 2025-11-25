<template>
  <q-page class="pago-qr-page flex flex-center q-pa-lg">
    <!-- 🔹 Fondo dinámico -->
    <div class="animated-bg"></div>

    <q-card class="q-pa-lg shadow-5 pago-card">
      <!-- 🔹 Título -->
      <div class="text-h5 text-center text-weight-bold titulo-pago q-mb-md">
        EduPlatform - Pago por QR
      </div>

      <!-- 📄 Descripción -->
      <div class="text-center text-grey-8 q-mb-lg">
        Estás a punto de suscribirte al plan
        <b class="text-morado">{{ nombrePlan || "..." }}</b
        ><br />
        por un monto de <b class="text-rosa">Bs {{ precioPlan || 0 }}</b
        >.
      </div>

      <!-- 🧾 Datos de facturación -->
      <q-form @submit.prevent="iniciarPago" class="q-mb-md">
        <q-input
          v-model="nombreFactura"
          label="Nombre completo para la factura"
          outlined
          dense
          class="q-mb-sm campo-pago"
          :rules="[(val) => !!val || 'El nombre es obligatorio']"
        >
          <template v-slot:prepend>
            <q-icon name="person" color="morado" />
          </template>
        </q-input>

        <q-input
          v-model="nit"
          label="NIT (opcional)"
          outlined
          dense
          class="q-mb-sm campo-pago"
        >
          <template v-slot:prepend>
            <q-icon name="badge" color="morado" />
          </template>
        </q-input>

        <q-input
          v-model="razonSocial"
          label="Razón social (opcional)"
          outlined
          dense
          class="q-mb-md campo-pago"
        >
          <template v-slot:prepend>
            <q-icon name="business" color="morado" />
          </template>
        </q-input>

        <!-- 🖼️ Imagen QR -->
        <div class="flex flex-center q-mb-md">
          <div class="qr-container">
            <img :src="qrData" alt="QR de pago" class="qr-image" />
          </div>
        </div>

        <!-- ⏳ Estado -->
        <div v-if="!pagando" class="text-center">
          <q-btn
            label="PAGAR AHORA"
            icon="qr_code_2"
            class="btn-pagar"
            glossy
            unelevated
            type="submit"
            style="width: 100%"
          />
        </div>

        <!-- 🔁 Contador simulando pago -->
        <div v-else class="text-center">
          <q-spinner-dots color="morado" size="40px" />
          <div class="text-subtitle1 text-morado q-mt-sm">
            Procesando pago en {{ contador }} segundos...
          </div>
        </div>
      </q-form>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useSuscripcionStore } from "src/stores/suscripcion";
import { useQuasar } from "quasar";

const $q = useQuasar();
const router = useRouter();
const route = useRoute();
const suscripcionStore = useSuscripcionStore();

// 📦 Datos del plan
const nombrePlan = ref("");
const precioPlan = ref(0);

// 🧾 Datos de factura
const nombreFactura = ref("");
const nit = ref("");
const razonSocial = ref("");

// 📲 Imagen QR
const qrData = ref(
  "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=EduPlatform%20Pago%20QR"
);

// 🔁 Control del proceso de pago
const pagando = ref(false);
const contador = ref(5);
let intervalo = null;

// 🕹️ Iniciar pago simulado
async function iniciarPago() {
  if (!nombreFactura.value) {
    $q.notify({
      type: "warning",
      message: "Debes ingresar el nombre completo.",
    });
    return;
  }

  suscripcionStore.setPaymentData({
    nombre: nombreFactura.value,
    nit: nit.value || null,
    razon_social: razonSocial.value || null,
  });

  pagando.value = true;
  contador.value = 5;

  intervalo = setInterval(() => {
    contador.value--;
    if (contador.value <= 0) {
      clearInterval(intervalo);
      procesarPago();
    }
  }, 1000);
}

// 💳 Procesar suscripción real
async function procesarPago() {
  try {
    $q.notify({
      message: "Pago recibido. Activando tu suscripción...",
      color: "positive",
    });
    await suscripcionStore.procesarSuscripcion();
  } catch (err) {
    $q.notify({
      type: "negative",
      message: "Error al procesar el pago",
    });
    pagando.value = false;
  }
}

// ⚙️ Inicialización
onMounted(() => {
  if (suscripcionStore.selectedPlan) {
    nombrePlan.value = suscripcionStore.selectedPlan.nombre;
    precioPlan.value = suscripcionStore.selectedPlan.precio;
  } else if (route.query.nombre && route.query.precio) {
    nombrePlan.value = route.query.nombre;
    precioPlan.value = route.query.precio;
    suscripcionStore.setPlan({
      idplan: route.query.idplan,
      nombre: route.query.nombre,
      precio: route.query.precio,
    });
  }

  if (!suscripcionStore.selectedTipoPago) {
    suscripcionStore.setTipoPago({ nombre: "QR" });
  }
});
</script>

<style scoped>
/* 🌌 Fondo general tipo EduPlatform */
.pago-qr-page {
  background: radial-gradient(circle at 20% 20%, #19193b, #111836 80%);
  min-height: 100vh;
  position: relative;
  overflow: hidden;
}

/* Luces tipo blobs */
.animated-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
}
.animated-bg::before,
.animated-bg::after {
  content: "";
  position: fixed;
  width: 480px;
  height: 480px;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.55;
  animation: floatLights 14s ease-in-out infinite alternate;
}
.animated-bg::before {
  top: -10%;
  left: -15%;
  background: radial-gradient(circle, rgba(184, 58, 45, 1), transparent 70%);
  box-shadow: 0 0 55px rgba(184, 58, 45, 0.9);
}
.animated-bg::after {
  bottom: -15%;
  right: -10%;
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
    transform: translate(-20px, 25px) scale(1);
  }
}

/* 🔸 Tarjeta principal tipo glass */
.pago-card {
  position: relative;
  z-index: 2;
  border-radius: 20px;
  max-width: 520px;
  width: 100%;
  background: rgba(25, 25, 59, 0.9);
  color: #ecf0f1;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 24px 45px rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(18px);
}

/* 🟣 Título con degradado */
.titulo-pago {
  background: linear-gradient(90deg, #ecf0f1, #ff6b6b, #b83a2d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 14px rgba(255, 107, 107, 0.6);
}

/* Descripción en clarito */
.pago-card .text-grey-8 {
  color: rgba(236, 240, 241, 0.88) !important;
}

/* Colores de texto auxiliares */
.text-morado {
  color: #78aaff;
}
.text-rosa {
  color: #ffb347;
}

/* 🧾 Inputs estilo perfil */
.campo-pago {
  margin-bottom: 0.5rem;
}

:deep(.campo-pago .q-field__control) {
  background: rgba(255, 255, 255, 0.06) !important;
  border-radius: 12px !important;
  border: 1px solid rgba(255, 255, 255, 0.18) !important;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.45);
  transition: all 0.25s ease;
}

:deep(.campo-pago .q-field--focused .q-field__control) {
  border-color: #ff6b6b !important;
  background: rgba(255, 255, 255, 0.12) !important;
  box-shadow: 0 0 18px rgba(255, 107, 107, 0.5);
}

:deep(.campo-pago .q-field__label) {
  color: #ecf0f1 !important;
  font-weight: 600;
}

:deep(.campo-pago .q-field__native),
:deep(.campo-pago .q-field__input) {
  color: #ffffff !important;
  font-size: 0.98rem;
}

/* 🧾 QR */
.qr-container {
  padding: 12px;
  border-radius: 16px;
  background: radial-gradient(circle at 10% 0, #1a1a3d, #2a2756);
  box-shadow: 0 0 24px rgba(120, 170, 255, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.18);
}
.qr-image {
  width: 240px;
  height: 240px;
  object-fit: contain;
}

/* 💳 Botón coherente (naranja degradado) */
.btn-pagar {
  border-radius: 12px;
  color: #ffffff !important;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  background: linear-gradient(135deg, #ff6a3dea, #ca872ae1) !important;
  box-shadow: 0 10px 25px rgba(230, 87, 43, 0.55) !important;
  position: relative;
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.btn-pagar::after {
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
.btn-pagar:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 32px rgba(255, 107, 61, 0.8) !important;
}
.btn-pagar:hover::after {
  opacity: 1;
}

/* 💜 Color global para íconos morados */
:deep(.q-icon[color="morado"]) {
  color: #78aaff !important;
}
</style>

<template>
  <q-page class="factura-page flex flex-center q-pa-lg">
    <!-- Fondo (solo para bloquear eventos, el efecto va en ::before / ::after) -->
    <div class="animated-bg"></div>

    <div class="row justify-center full-width">
      <div class="col-12 col-md-8">
        <q-card class="shadow-8 factura-card">
          <!-- 🧾 Encabezado -->
          <q-card-section class="row items-center justify-between header-card">
            <div>
              <div class="text-h5 text-bold factura-title">
                {{
                  factura?.tipo === "suscripcion"
                    ? "Factura de Suscripción"
                    : ["licencia", "pago_profesor"].includes(factura?.tipo)
                    ? "Factura de Pago a Profesor"
                    : "Factura"
                }}
              </div>
            </div>
            <q-icon name="receipt_long" size="48px" color="white" />
          </q-card-section>

          <!-- 👤 Datos del Cliente -->
          <q-card-section>
            <div class="text-h6 text-morado text-bold q-mb-sm">
              Datos del Cliente
            </div>
            <q-list dense separator>
              <q-item>
                <q-item-section>A nombre de</q-item-section>
                <q-item-section side>
                  {{
                    factura?.cliente
                      ? `${factura.cliente.nombres || ""} ${
                          factura.cliente.apellidos || ""
                        }`
                      : factura?.nombre_factura ||
                        `${factura?.usuario?.nombres || ""} ${
                          factura?.usuario?.apellidos || ""
                        }` ||
                        "Desconocido"
                  }}
                </q-item-section>
              </q-item>

              <q-item v-if="factura?.nit">
                <q-item-section>NIT</q-item-section>
                <q-item-section side>{{ factura.nit }}</q-item-section>
              </q-item>

              <q-item v-if="factura?.razon_social">
                <q-item-section>Razón Social</q-item-section>
                <q-item-section side>{{ factura.razon_social }}</q-item-section>
              </q-item>
            </q-list>
          </q-card-section>

          <q-separator />

          <!-- 🧩 Contenido variable -->
          <q-card-section>
            <template v-if="factura?.tipo === 'suscripcion'">
              <div class="text-h6 text-morado text-bold q-mb-sm">
                Detalles de Suscripción
              </div>
              <q-list dense separator>
                <q-item>
                  <q-item-section>Plan</q-item-section>
                  <q-item-section side>
                    {{ factura?.plan?.nombre || "No especificado" }}
                  </q-item-section>
                </q-item>
                <q-item>
                  <q-item-section>Duración</q-item-section>
                  <q-item-section side>
                    {{ factura?.plan?.duracion || "-" }} meses
                  </q-item-section>
                </q-item>
                <q-item>
                  <q-item-section>Precio</q-item-section>
                  <q-item-section side class="text-rosa">
                    Bs. {{ factura?.plan?.precio || factura?.total }}
                  </q-item-section>
                </q-item>
              </q-list>
            </template>

            <template
              v-else-if="['licencia', 'pago_profesor'].includes(factura?.tipo)"
            >
              <div class="text-h6 text-morado text-bold q-mb-sm">
                Detalles del Curso
              </div>
              <q-list dense separator>
                <q-item>
                  <q-item-section>Curso</q-item-section>
                  <q-item-section side>
                    {{
                      factura?.licencia?.curso?.nombre ||
                      factura?.pago_profesor?.licencia?.curso?.nombre ||
                      "Curso no disponible"
                    }}
                  </q-item-section>
                </q-item>

                <q-item>
                  <q-item-section>Profesor</q-item-section>
                  <q-item-section side>
                    {{
                      factura?.pago_profesor?.profesor?.usuario?.nombres ||
                      factura?.licencia?.curso?.profesor?.usuario?.nombres ||
                      "Sin datos"
                    }}
                    {{
                      factura?.pago_profesor?.profesor?.usuario?.apellidos ||
                      factura?.licencia?.curso?.profesor?.usuario?.apellidos ||
                      ""
                    }}
                  </q-item-section>
                </q-item>

                <q-item>
                  <q-item-section>Método de pago</q-item-section>
                  <q-item-section side>
                    {{
                      factura?.pago_profesor?.metodo_pago
                        ? formatearMetodo(factura.pago_profesor.metodo_pago)
                        : factura?.tipoPago?.nombre || "Transferencia / QR"
                    }}
                  </q-item-section>
                </q-item>

                <q-item>
                  <q-item-section>Referencia</q-item-section>
                  <q-item-section side>
                    {{
                      factura?.pago_profesor?.referencia ||
                      factura?.referencia ||
                      "-"
                    }}
                  </q-item-section>
                </q-item>

                <q-item>
                  <q-item-section>Monto pagado</q-item-section>
                  <q-item-section side class="text-rosa">
                    Bs. {{ factura?.total }}
                  </q-item-section>
                </q-item>
              </q-list>
            </template>

            <template v-else>
              <div class="text-negative q-mt-sm">
                ⚠️ Tipo de factura desconocido.
              </div>
            </template>
          </q-card-section>

          <q-separator />

          <!-- 💳 Detalles de pago -->
          <q-card-section>
            <div class="text-h6 text-morado text-bold q-mb-sm">
              Detalles Generales del Pago
            </div>
            <q-list dense separator>
              <q-item>
                <q-item-section>Método de pago</q-item-section>
                <q-item-section side>
                  {{
                    factura?.tipoPago?.nombre ||
                    factura?.tipo_pago?.nombre ||
                    factura?.pago_profesor?.metodo_pago ||
                    "No especificado"
                  }}
                </q-item-section>
              </q-item>

              <q-item>
                <q-item-section>Total</q-item-section>
                <q-item-section side class="text-bold text-rosa">
                  Bs. {{ factura?.total }}
                </q-item-section>
              </q-item>

              <q-item>
                <q-item-section>Estado</q-item-section>
                <q-item-section side>
                  <q-badge
                    :color="
                      factura?.estado === 'pagada' ? 'positive' : 'negative'
                    "
                    align="top"
                  >
                    {{ factura?.estado || "sin estado" }}
                  </q-badge>
                </q-item-section>
              </q-item>

              <q-item>
                <q-item-section>Fecha</q-item-section>
                <q-item-section side>
                  {{ formatFecha(factura?.fecha) }}
                </q-item-section>
              </q-item>
            </q-list>
          </q-card-section>

          <q-separator />

          <!-- 🔘 Acciones -->
          <q-card-actions align="right" class="q-pa-md acciones-card">
            <q-btn
              flat
              icon="arrow_back"
              label="Volver"
              class="btn-volver"
              @click="goBack"
            />
            <q-btn
              icon="picture_as_pdf"
              label="Descargar PDF"
              class="btn-descargar"
              @click="downloadPDF"
            />
          </q-card-actions>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { api } from "boot/axios";

const route = useRoute();
const router = useRouter();
const factura = ref(null);

function formatFecha(dateStr) {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return date.toLocaleDateString("es-BO", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatearMetodo(valor) {
  const metodos = {
    transferencia: "Transferencia Bancaria",
    qr: "Pago por QR",
    efectivo: "Efectivo",
    cheque: "Cheque",
    otro: "Otro",
  };
  return metodos[valor] || valor || "No especificado";
}

async function loadFactura() {
  try {
    const { data } = await api.get(`/facturas/${route.params.id}`);
    factura.value = data.data || data;
  } catch (err) {
    console.error("❌ Error cargando factura:", err);
  }
}

function goBack() {
  if (["licencia", "pago_profesor"].includes(factura.value?.tipo)) {
    router.push({ name: "admin-pagos-profesores" });
  } else {
    router.push({ name: "estudiante-dashboard" });
  }
}

async function downloadPDF() {
  if (!factura.value?.idfactura) return alert("Factura inválida");
  try {
    const response = await api.get(`/facturas/${factura.value.idfactura}/pdf`, {
      responseType: "blob",
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `factura_${factura.value.idfactura}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (err) {
    console.error("❌ Error descargando PDF:", err);
    alert("No se pudo descargar el PDF");
  }
}

onMounted(loadFactura);
</script>

<style scoped>
/* 🌌 Fondo general igual estilo perfil */
.factura-page {
  background: radial-gradient(circle at 20% 20%, #19193b, #111836 80%);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

/* Triángulos de luz animados (copiado del perfil) */
.factura-page::before,
.factura-page::after {
  content: "";
  position: fixed;
  width: 520px;
  height: 520px;
  background: linear-gradient(135deg, rgba(184, 58, 45, 1), transparent);
  clip-path: polygon(50% 0, 0 100%, 100% 100%);
  opacity: 0.45;
  filter: blur(10px);
  z-index: 1;
  animation: triMove 7s ease-in-out infinite alternate;
  box-shadow: 0 0 55px rgba(184, 58, 45, 0.9);
}

.factura-page::after {
  background: linear-gradient(135deg, rgba(120, 170, 255, 1), transparent);
  top: auto;
  bottom: -20%;
  right: -25%;
  left: auto;
  animation: triMove2 7s ease-in-out infinite alternate;
  opacity: 0.55;
  box-shadow: 0 0 70px rgba(120, 170, 255, 1);
}

@keyframes triMove {
  0% {
    top: -30%;
    left: -25%;
    transform: translate(0, 0) rotate(0deg);
  }
  25% {
    top: -10%;
    left: 10%;
    transform: translate(20px, -10px) rotate(15deg);
  }
  50% {
    top: 5%;
    left: 40%;
    transform: translate(-20px, 10px) rotate(30deg);
  }
  75% {
    top: -15%;
    left: 60%;
    transform: translate(10px, -15px) rotate(20deg);
  }
  100% {
    top: -30%;
    left: 80%;
    transform: translate(-15px, 20px) rotate(35deg);
  }
}

@keyframes triMove2 {
  0% {
    bottom: -25%;
    right: -30%;
    transform: translate(0, 0) rotate(0deg);
  }
  25% {
    bottom: -5%;
    right: 0%;
    transform: translate(-15px, 10px) rotate(-20deg);
  }
  50% {
    bottom: 15%;
    right: 20%;
    transform: translate(20px, -10px) rotate(-35deg);
  }
  75% {
    bottom: 0%;
    right: 40%;
    transform: translate(-10px, 5px) rotate(-25deg);
  }
  100% {
    bottom: -20%;
    right: 60%;
    transform: translate(15px, -15px) rotate(-40deg);
  }
}

/* contenedor de fondo (solo para mantener la estructura) */
.animated-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
}

/* 💙 Card tipo glass como la de docente */
.factura-card {
  position: relative;
  z-index: 2;
  background: rgba(25, 25, 59, 0.9);
  border-radius: 20px;
  width: 100%;
  max-width: 850px;
  color: white;
  box-shadow: 0 24px 45px rgba(0, 0, 0, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(18px);
  transition: 0.3s ease;
  font-size: 1.02rem;
}

/* ✨ Encabezado */
.header-card {
  border-radius: 16px 16px 0 0;
  padding: 1.4rem 1rem;
  background: linear-gradient(
    120deg,
    rgba(231, 126, 77, 0.678),
    rgba(184, 59, 45, 0.541)
  );
  box-shadow: 0 0 20px rgba(255, 107, 107, 0.4);
}

/* Texto del título con degradado tipo perfil */
.factura-title {
  background: linear-gradient(90deg, #0c0e6d, #4d27a5, #0c1375);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Colores de texto */
.text-morado {
  color: #ecf0f1;
}
.text-rosa {
  color: #ffb3c1;
}

/* Secciones internas tipo perfil */
.q-card-section {
  background: rgba(255, 255, 255, 0.02);
  border-radius: 14px;
  margin: 10px 12px;
}

/* Listas dentro de la tarjeta */
:deep(.q-list .q-item) {
  font-size: 0.95rem;
}
:deep(.q-item__section--side) {
  font-weight: 600;
}

/* Footer acciones */
.acciones-card {
  background: transparent;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

/* Botón Volver */
.btn-volver {
  font-weight: 600;
  border-radius: 12px;
  padding: 8px 20px;
  color: #ecf0f1 !important;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.04);
  text-transform: none;
}
.btn-volver:hover {
  background: rgba(255, 255, 255, 0.12);
  transform: translateY(-1px);
}

/* Botón Descargar (igual que guardar-btn del perfil) */
.btn-descargar {
  font-weight: 700;
  font-size: 1rem;
  border-radius: 12px;
  padding: 10px 24px;
  color: #ffffff !important;
  background: linear-gradient(135deg, #ff6347c5, #ff4f1a) !important;

  text-transform: none;
}
.btn-descargar:hover {
  transform: translateY(-1px);
  box-shadow: 0 0 32px rgba(255, 140, 26, 0.95);
}

/* Badge estado */
:deep(.q-badge) {
  text-transform: uppercase;
  font-weight: 700;
  letter-spacing: 0.4px;
}
</style>

<template>
  <q-page class="student-dashboard-page q-pa-md">
    <!-- Fondo animado -->
    <div class="dashboard-animated-bg">
      <div class="oval oval-1"></div>
      <div class="oval oval-2"></div>
      <div class="oval oval-3"></div>
      <div class="oval oval-4"></div>
      <div class="oval oval-5"></div>
    </div>

    <div class="dashboard-inner">
      <!-- HERO -->
      <div class="hero-student column items-center q-pt-xl q-pb-lg">
        <div class="text-h3 hero-title-glow q-mb-sm">
          🎓 Hola, {{ nombreMostrado }}
        </div>
        <div class="text-subtitle1 hero-subtitle-light">
          Explora nuevos cursos y continúa tu ruta de aprendizaje.
        </div>
      </div>

      <!-- ACCESOS RÁPIDOS -->
      <div class="section-title q-mt-md q-mb-sm">✨ Accesos rápidos</div>

      <div class="row q-col-gutter-md q-mb-xl">
        <!-- Catálogo -->
        <div class="col-12 col-sm-6 col-md-3">
          <q-card class="access-card" @click="goCatalogo">
            <q-card-section class="text-center">
              <q-icon
                name="description"
                color="cyan-3"
                size="64px"
                class="icon-glow"
              />
              <div class="access-label q-mt-sm">Catálogo de cursos</div>
            </q-card-section>
          </q-card>
        </div>

        <!-- Mis cursos -->
        <div class="col-12 col-sm-6 col-md-3">
          <q-card class="access-card" @click="goMisCursos">
            <q-card-section class="text-center">
              <q-icon
                name="favorite"
                color="pink-4"
                size="64px"
                class="icon-glow"
              />
              <div class="access-label q-mt-sm">Mis cursos</div>
            </q-card-section>
          </q-card>
        </div>

        <!-- Historial suscripciones -->
        <div class="col-12 col-sm-6 col-md-3">
          <q-card class="access-card" @click="goHistorialSuscripciones">
            <q-card-section class="text-center">
              <q-icon
                name="receipt_long"
                color="light-blue-4"
                size="64px"
                class="icon-glow"
              />
              <div class="access-label q-mt-sm">Historial de suscripciones</div>
            </q-card-section>
          </q-card>
        </div>

        <!-- Historial facturas -->
        <div class="col-12 col-sm-6 col-md-3">
          <q-card class="access-card" @click="goHistorialFacturas">
            <q-card-section class="text-center">
              <q-icon
                name="article"
                color="amber-4"
                size="64px"
                class="icon-glow"
              />
              <div class="access-label q-mt-sm">Historial de facturas</div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- CURSOS DISPONIBLES -->
      <div class="section-title q-mb-sm">📚 Cursos disponibles para ti</div>

      <!-- Loader -->
      <div v-if="loading" class="text-center q-mt-md">
        <q-spinner-dots color="primary" size="40px" />
        <div class="text-grey-4 q-mt-sm">Cargando cursos...</div>
      </div>

      <!-- Sin cursos -->
      <div
        v-else-if="cursos.length === 0"
        class="text-grey-4 q-mt-md text-center"
      >
        Aún no hay cursos disponibles en el catálogo.
      </div>

      <!-- Lista de cursos -->
      <div v-else>
        <q-card
          v-for="curso in cursos"
          :key="curso.idcurso"
          class="q-mb-md curso-card"
          flat
        >
          <div class="row no-wrap items-stretch curso-inner">
            <!-- Imagen -->
            <q-img
              v-if="curso.imagen_url"
              :src="curso.imagen_url"
              class="curso-img q-mr-md"
              contain
            />

            <!-- Info -->
            <div class="col curso-info">
              <div class="text-h6 curso-nombre">
                {{ curso.nombre }}
              </div>
              <div class="text-subtitle2 curso-desc">
                {{ curso.descripcion || "Sin descripción" }}
              </div>
              <q-badge
                :color="
                  curso.nivel === 'Avanzado'
                    ? 'red'
                    : curso.nivel === 'Intermedio'
                    ? 'orange'
                    : 'green'
                "
                class="q-mt-sm curso-nivel"
              >
                {{ curso.nivel || "Básico" }}
              </q-badge>
            </div>

            <!-- Botón Ver detalles -->
            <div class="curso-btn-wrapper">
              <q-btn
                class="btn-ver-detalles"
                label="Ver detalles"
                @click="verCurso(curso.idcurso)"
                unelevated
              />
            </div>
          </div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { api } from "boot/axios";
import { useAuthStore } from "src/stores/auth";

const router = useRouter();
const auth = useAuthStore();

const cursos = ref([]);
const loading = ref(false);

// Nombre que mostramos en el hero
const nombreMostrado = computed(
  () => auth.user?.nombres || auth.user?.name || "Estudiante"
);

async function loadCursos() {
  loading.value = true;
  try {
    const { data } = await api.get("/catalogo/cursos");
    cursos.value = data.data || data; // soporta paginate
  } catch (err) {
    console.error("❌ Error cargando cursos:", err.response?.data || err);
  } finally {
    loading.value = false;
  }
}

function verCurso(idcurso) {
  router.push({ name: "curso-detalle", params: { idcurso } });
}

// Accesos rápidos
function goCatalogo() {
  router.push({ name: "catalogo-cursos" });
}
function goMisCursos() {
  router.push({ name: "mis-cursos" });
}
function goHistorialSuscripciones() {
  router.push({ name: "suscripciones-historial" });
}
function goHistorialFacturas() {
  router.push({ name: "facturas-historial" });
}

onMounted(() => {
  loadCursos();
});
</script>

<style scoped>
/* Fondo general */
.student-dashboard-page {
  min-height: 100vh;
  background: radial-gradient(circle at 20% 20%, #19193b, #111836 80%);
  color: #ecf0f1;
  position: relative;
  overflow: hidden;
}

.dashboard-inner {
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
  z-index: 2;
}

/* ---------- Fondo animado ---------- */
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

/* Animaciones */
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

/* ---------- HERO ---------- */
.hero-student {
  text-align: center;
}

.hero-title-glow {
  font-weight: 900;
  font-size: 2.6rem;
  color: #f5ffff;
  text-shadow: 0 0 16px rgba(0, 255, 255, 0.75), 0 0 40px rgba(0, 140, 255, 0.9);
  letter-spacing: 1px;
}

.hero-subtitle-light {
  color: #e1f5fe;
  opacity: 0.9;
  font-weight: 400;
  text-shadow: 0 0 8px rgba(0, 0, 0, 0.6);
}

/* ---------- Secciones ---------- */
.section-title {
  font-size: 1.3rem;
  font-weight: 700;
  color: #80d8ff;
  text-shadow: 0 0 10px rgba(128, 216, 255, 0.9);
}

/* ---------- Accesos rápidos ---------- */
.access-card {
  background: radial-gradient(circle at 10% 0%, #222b55, #111836 70%);
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 0 25px rgba(0, 0, 0, 0.7);
  cursor: pointer;
  transition: all 0.3s ease;

  /* mismo tamaño para todas */
  min-height: 180px;
  display: flex;
}

.access-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 0 35px rgba(0, 184, 255, 0.8);
}

/* el contenido se centra vertical y horizontalmente */
.access-card .q-card__section {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.icon-glow {
  text-shadow: 0 0 12px rgba(255, 255, 255, 0.7);
}

.access-label {
  text-shadow: 0 0 6px rgba(255, 255, 255, 0.4);
  font-size: 0.95rem;
  text-align: center;
}

/* ---------- Lista de cursos ---------- */
.curso-card {
  background: rgba(25, 25, 59, 0.9);
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 18px 35px rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(16px);
  position: relative;
  z-index: 1;
}

.curso-inner {
  padding: 0.8rem 1rem;
}

.curso-img {
  width: 140px;
  height: 90px;
  border-radius: 12px;
  overflow: hidden;
}

.curso-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.curso-nombre {
  color: #ffffff;
  font-weight: 600;
}

.curso-desc {
  color: #bdc3c7;
}

.curso-nivel {
  font-weight: 600;
}

.curso-btn-wrapper {
  width: 140px;
  height: 90px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-ver-detalles {
  width: 100%;
  height: 100%;
  border-radius: 12px;
  text-transform: uppercase;
  font-weight: 700;
  font-size: 0.9rem;
  color: #ffffff;
  background: rgba(255, 107, 107, 0.5);
  box-shadow: 0 0 8px rgba(255, 107, 107, 0.35);
  transition: all 0.25s ease;
}

.btn-ver-detalles:hover {
  transform: translateY(-1px);
  background: rgba(255, 107, 107, 0.8);
  box-shadow: 0 0 26px rgba(255, 107, 107, 1);
}

/* Responsive */
@media (max-width: 700px) {
  .curso-inner {
    flex-direction: column;
    align-items: stretch;
  }

  .curso-img,
  .curso-btn-wrapper {
    width: 100%;
  }

  .curso-btn-wrapper {
    margin-top: 0.6rem;
  }
}
</style>

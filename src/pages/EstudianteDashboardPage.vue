<template>
  <q-page class="dashboard-page q-pa-md">
    <!-- Fondo animado -->
    <div class="dashboard-animated-bg">
      <div class="oval oval-1"></div>
      <div class="oval oval-2"></div>
      <div class="oval oval-3"></div>
      <div class="oval oval-4"></div>
      <div class="oval oval-5"></div>
    </div>

    <!-- Encabezado -->
    <div class="row items-center q-mb-md">
      <div class="text-h6 titulo-dashboard">Cursos disponibles</div>
    </div>

    <!-- Lista de cursos -->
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
          <div class="text-h6 curso-nombre">{{ curso.nombre }}</div>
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

    <!-- Loader -->
    <div v-if="loading" class="text-center q-mt-lg">
      <q-spinner-dots color="primary" size="40px" />
      <div class="text-grey">Cargando cursos...</div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { api } from "boot/axios";
import { useRouter } from "vue-router";

const router = useRouter();
const cursos = ref([]);
const loading = ref(false);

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

onMounted(() => {
  loadCursos();
});
</script>

<style scoped>
/* Fondo general */
.dashboard-page {
  min-height: 100vh;
  background: radial-gradient(circle at 20% 20%, #19193b, #111836 80%);
  color: #ecf0f1;
  position: relative;
  overflow: hidden;
}

/* Óvalos animados, más difuminados y pequeños */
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

/* 5 óvalos en distintas zonas */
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

/* Título con degradado */
.titulo-dashboard {
  background: linear-gradient(90deg, #eb5935, #ff6b6b, #b83a2d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-weight: 700;
  position: relative;
  z-index: 1;
}

/* Card contenedora del curso (estilo glass) */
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

/* Imagen del curso */
.curso-img {
  width: 140px;
  height: 90px;
  border-radius: 12px;
  overflow: hidden;
}

/* Texto del curso */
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

/* Wrapper del botón, mismo tamaño que la imagen */
.curso-btn-wrapper {
  width: 140px;
  height: 90px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Botón Ver detalles con menos brillo en reposo */
.btn-ver-detalles {
  width: 100%;
  height: 100%;
  border-radius: 12px;
  text-transform: uppercase;
  font-weight: 700;
  font-size: 0.9rem;
  color: #ffffff;
  background: rgba(255, 107, 107, 0.5);
  box-shadow: 0 0 8px rgba(255, 107, 107, 0.35); /* mucho más suave */
  transition: all 0.25s ease;
}

/* Hover: recién aquí brilla más */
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

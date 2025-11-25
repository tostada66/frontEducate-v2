<template>
  <q-page class="mis-cursos-page q-pa-lg">
    <!-- 🌌 Fondo animado -->
    <div class="bubble-bg">
      <div class="bubble bubble-1"></div>
      <div class="bubble bubble-2"></div>
      <div class="bubble bubble-3"></div>
      <div class="bubble bubble-4"></div>
      <div class="bubble bubble-5"></div>
    </div>
    <div class="wave-bg">
      <div class="wave"></div>
    </div>

    <div class="mis-cursos-container">
      <!-- 🧾 Título -->
      <div class="titulo-mis-cursos q-mb-xl">Mis Cursos Inscritos</div>

      <q-separator color="primary" inset />

      <!-- 🔍 Barra de filtros -->
      <div class="filtros-container q-mb-lg row q-col-gutter-md">
        <!-- Buscar por nombre -->
        <div class="col-12 col-md-4">
          <div class="q-mb-xs text-grey-7">
            <span class="filtro-label">Buscar por nombre</span>
          </div>
          <q-input
            v-model="filtros.busqueda"
            outlined
            rounded
            dense
            placeholder="Ej. Algoritmos"
            clearable
            debounce="300"
          >
            <template #prepend>
              <q-icon name="search" />
            </template>
          </q-input>
        </div>

        <!-- Categoría -->
        <div class="col-12 col-md-3">
          <div class="q-mb-xs text-grey-7">
            <span class="filtro-label">Categoría</span>
          </div>
          <q-select
            v-model="filtros.categoria"
            :options="categorias"
            option-value="idcategoria"
            option-label="nombre"
            outlined
            rounded
            dense
            clearable
            emit-value
            map-options
            placeholder="Selecciona categoría"
          />
        </div>

        <!-- Nivel -->
        <div class="col-12 col-md-3">
          <div class="q-mb-xs text-grey-7">
            <span class="filtro-label">Nivel</span>
          </div>
          <q-select
            v-model="filtros.nivel"
            :options="nivelesConIcono"
            option-value="value"
            option-label="label"
            emit-value
            map-options
            outlined
            rounded
            dense
            clearable
            placeholder="Selecciona nivel"
          >
            <template #option="scope">
              <q-item v-bind="scope.itemProps">
                <q-item-section avatar>
                  <q-icon :name="scope.opt.icon" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ scope.opt.label }}</q-item-label>
                </q-item-section>
              </q-item>
            </template>
          </q-select>
        </div>
      </div>

      <!-- Loader -->
      <div v-if="loading" class="row justify-center q-mt-lg">
        <q-spinner-dots color="primary" size="40px" />
      </div>

      <!-- 📚 Grid de cursos -->
      <div
        v-else-if="cursosFiltrados.length"
        class="row q-col-gutter-lg q-mt-lg"
      >
        <div
          v-for="curso in cursosFiltrados"
          :key="curso.idcurso"
          class="col-12 col-md-6 col-lg-4"
        >
          <q-card class="curso-card shadow-4">
            <!-- Imagen -->
            <div class="curso-img-container">
              <img
                :src="fixUrl(curso)"
                alt="Imagen del curso"
                class="curso-img"
              />
              <div class="curso-overlay">
                <div class="curso-titulo">Curso: {{ curso.nombre }}</div>
              </div>
            </div>

            <!-- Información -->
            <q-card-section>
              <div class="row items-center justify-between q-mb-sm">
                <div class="row items-center">
                  <span class="info-label q-mr-sm"> Categoría: </span>
                  <q-badge
                    color="secondary"
                    class="text-caption"
                    :label="curso.categoria?.nombre || 'Sin categoría'"
                  />
                </div>
                <div class="row items-center">
                  <span class="info-label q-mr-sm"> Nivel: </span>
                  <q-badge
                    class="text-caption nivel-badge"
                    :label="curso.nivel || 'General'"
                  />
                </div>
              </div>

              <!-- 👨‍🏫 Profesor -->
              <div class="q-mb-sm">
                <span class="info-label"> Profesor: </span>
                <span class="info-value">
                  {{ curso.profesor?.nombre_completo || "No asignado" }}
                </span>
              </div>

              <!-- 📝 Descripción -->
              <div class="q-mb-sm">
                <span class="info-label"> Descripción: </span>
                <span class="info-value">
                  {{ curso.descripcion || "Sin descripción" }}
                </span>
              </div>

              <!-- ⏱ Duración -->
              <div class="q-mb-sm">
                <span class="info-label"> Duración: </span>
                <span class="info-value">
                  {{
                    curso.duracion_total
                      ? formatearDuracion(curso.duracion_total)
                      : "No definida"
                  }}
                </span>
              </div>

              <!-- 🔹 Progreso -->
              <div class="q-mt-sm">
                <div class="text-caption text-grey-4 q-mb-xs">
                  Avance del curso
                </div>
                <q-linear-progress
                  :value="(curso.porcentaje_avance || 0) / 100"
                  color="accent"
                  size="18px"
                  stripe
                  rounded
                  class="progreso-barra"
                />
                <div class="text-caption text-right text-accent q-mt-xs">
                  {{ curso.porcentaje_avance || 0 }}%
                </div>
              </div>
            </q-card-section>

            <!-- Acciones -->
            <q-card-actions align="right">
              <q-btn
                flat
                round
                size="lg"
                class="favorite-btn"
                icon="favorite"
                @click="desuscribirCurso(curso)"
              />
              <q-btn
                label="Ver curso"
                class="btn-ver-curso"
                @click="goCursoDetalle(curso.idcurso)"
              />
            </q-card-actions>
          </q-card>
        </div>
      </div>

      <!-- Mensaje vacío -->
      <div v-else class="text-center sin-cursos q-mt-xl">
        Aún no te has inscrito en ningún curso.
        <div class="q-mt-sm">
          <q-btn
            label="Explorar cursos"
            class="btn-explorar-cursos"
            @click="goCatalogo"
          />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { api } from "boot/axios";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";

const $q = useQuasar();
const router = useRouter();

const cursos = ref([]);
const categorias = ref([]);
const loading = ref(false);

const filtros = ref({
  busqueda: "",
  categoria: null,
  nivel: null,
});

const nivelesConIcono = [
  { label: "Básico", value: "Básico", icon: "school" },
  { label: "Intermedio", value: "Intermedio", icon: "trending_up" },
  { label: "Avanzado", value: "Avanzado", icon: "workspace_premium" },
];

// 🔹 Normalizar texto
function normalize(input) {
  if (input == null) return "";
  const str = typeof input === "string" ? input : String(input);
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

// 🕒 Formatear duración (segundos -> h:mm:ss / m:ss / Xs)
function formatearDuracion(segundos) {
  if (!segundos || segundos <= 0) return "No definida";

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

// 🧠 Cargar mis cursos
async function loadMisCursos() {
  loading.value = true;
  try {
    const { data } = await api.get("/mis-cursos");
    cursos.value = Array.isArray(data) ? data : [];

    // categorías únicas
    categorias.value = [
      ...new Map(
        cursos.value
          .filter((c) => c.categoria)
          .map((c) => [c.categoria.idcategoria, c.categoria])
      ).values(),
    ];
  } catch (err) {
    console.error("❌ Error cargando mis cursos:", err);
    $q.notify({ type: "negative", message: "Error cargando tus cursos" });
  } finally {
    loading.value = false;
  }
}

// 💔 Desuscribir curso
async function desuscribirCurso(curso) {
  try {
    await api.post(`/cursos/${curso.idcurso}/desuscribir`);
    cursos.value = cursos.value.filter((c) => c.idcurso !== curso.idcurso);
    $q.notify({ type: "warning", message: "Curso eliminado de Mis Cursos" });
  } catch (err) {
    console.error("❌ Error al desuscribir:", err);
    $q.notify({ type: "negative", message: "No se pudo eliminar el curso" });
  }
}

// 🖼️ Fix URL imagen
function fixUrl(curso) {
  if (curso.imagen_url) return curso.imagen_url;
  if (curso.imagen) return `http://127.0.0.1:8000/storage/${curso.imagen}`;
  return "/images/curso-placeholder.png";
}

// ➡️ Navegar al detalle del curso
function goCursoDetalle(idcurso) {
  router.push({ name: "curso-detalle", params: { idcurso } });
}

// ➡️ Ir al catálogo general
function goCatalogo() {
  router.push({ name: "catalogo-cursos" });
}

// 🔍 Filtros
const cursosFiltrados = computed(() => {
  return cursos.value.filter((curso) => {
    const nombre = normalize(curso.nombre);
    const busqueda = normalize(filtros.value.busqueda);

    const matchBusqueda = !busqueda || nombre.includes(busqueda);
    const matchCategoria =
      !filtros.value.categoria || curso.idcategoria === filtros.value.categoria;
    const matchNivel =
      !filtros.value.nivel ||
      normalize(curso.nivel) === normalize(filtros.value.nivel);

    return matchBusqueda && matchCategoria && matchNivel;
  });
});

onMounted(() => {
  loadMisCursos();
});
</script>

<style scoped>
/* 🎨 Paleta base */
:root {
  --primary: #b83a2d;
  --accent: #ff6b6b;
  --secondary: #ecf0f1;
  --bg-dark: #111836;
  --bg-card: #19193b;
}

/* 🌌 Fondo general con burbujas animadas */
.mis-cursos-page {
  min-height: 100vh;
  background: radial-gradient(circle at 20% 20%, #20104a, #050417 75%);
  position: relative;
  overflow-x: hidden;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

.mis-cursos-container {
  position: relative;
  z-index: 2;
}

/* Burbujas/óvalos */
.bubble-bg {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.bubble {
  position: absolute;
  border-radius: 50%;
  filter: blur(45px);
  opacity: 0.35;
  animation: floatBubble 18s ease-in-out infinite;
}

.bubble-1 {
  width: 220px;
  height: 140px;
  top: 5%;
  left: 8%;
  background: radial-gradient(circle, var(--accent), transparent 70%);
  animation-delay: 0s;
}
.bubble-2 {
  width: 180px;
  height: 160px;
  top: 15%;
  right: 5%;
  background: radial-gradient(circle, #ffcc80, transparent 70%);
  animation-delay: 3s;
}
.bubble-3 {
  width: 260px;
  height: 180px;
  bottom: 10%;
  left: 15%;
  background: radial-gradient(circle, var(--primary), transparent 70%);
  animation-delay: 6s;
}
.bubble-4 {
  width: 200px;
  height: 120px;
  bottom: 5%;
  right: 18%;
  background: radial-gradient(circle, #7d5fff, transparent 70%);
  animation-delay: 9s;
}
.bubble-5 {
  width: 160px;
  height: 140px;
  top: 40%;
  left: 45%;
  background: radial-gradient(
    circle,
    rgba(255, 107, 107, 0.7),
    transparent 70%
  );
  animation-delay: 12s;
}

@keyframes floatBubble {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
    opacity: 0.15;
  }
  25% {
    transform: translate3d(20px, -30px, 0) scale(1.05);
    opacity: 0.4;
  }
  50% {
    transform: translate3d(-30px, 20px, 0) scale(1.02);
    opacity: 0.3;
  }
  75% {
    transform: translate3d(25px, 30px, 0) scale(1.08);
    opacity: 0.45;
  }
  100% {
    transform: translate3d(-20px, -25px, 0) scale(1);
    opacity: 0.2;
  }
}

.wave {
  width: 200%;
  height: 100%;
  background: radial-gradient(
    circle at 20% 0%,
    rgba(184, 58, 45, 0.25),
    transparent 60%
  );
  animation: wave 16s ease-in-out infinite;
}
@keyframes wave {
  0%,
  100% {
    transform: translateX(-50%);
  }
  50% {
    transform: translateX(0%);
  }
}

/* 🔹 Título principal */
.titulo-mis-cursos {
  position: relative;
  z-index: 2;
  font-size: 2.2rem;
  font-weight: 700;
  text-align: center;
  margin-bottom: 2rem;
  background: linear-gradient(135deg, #ffffff, #ffcf99, #ff6b6b);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* 🔹 Caja de filtros (glass) */
.filtros-container {
  position: relative;
  z-index: 2;
  background: rgba(25, 25, 59, 0.35);
  backdrop-filter: blur(18px);
  padding: 16px 20px;
  border-radius: 18px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.filtro-label {
  font-size: 0.95rem;
  font-weight: 600;
  color: #e0e6f5;
}

/* Inputs/selects del filtro */
:deep(.filtros-container .q-field__control) {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.18);
}
:deep(.filtros-container .q-field__native),
:deep(.filtros-container .q-field__input) {
  font-size: 0.95rem;
  color: #f5f7ff;
}
:deep(.filtros-container .q-field__label) {
  color: rgba(224, 230, 245, 0.85);
}
:deep(.filtros-container .q-icon) {
  color: #e0e6f5;
}

/* Tarjeta de curso */
.curso-card {
  position: relative;
  z-index: 2;
  border-radius: 18px;
  overflow: hidden;
  background: rgba(25, 25, 59, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 16px 35px rgba(0, 0, 0, 0.45);
  transition: transform 0.2s, box-shadow 0.2s;
}
.curso-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 22px 45px rgba(0, 0, 0, 0.6);
}

/* Imagen */
.curso-img-container {
  position: relative;
  width: 100%;
  height: 190px;
  overflow: hidden;
}
.curso-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}
.curso-card:hover .curso-img {
  transform: scale(1.07);
}

/* Overlay con título */
.curso-overlay {
  position: absolute;
  bottom: 0;
  width: 100%;
  padding: 10px 14px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
}
.curso-titulo {
  color: #fff;
  font-size: 1.2rem;
  font-weight: 700;
}

/* Info de la tarjeta */
.info-label {
  font-weight: 600;
  font-size: 0.95rem;
  color: #f5f7ff;
  margin-right: 4px;
  display: inline-flex;
  align-items: center;
}
.info-value {
  font-size: 0.92rem;
  color: #d0d6f5;
}

/* Badge nivel */
.nivel-badge {
  background: linear-gradient(135deg, var(--primary), var(--accent));
  color: #ffffff;
  border-radius: 999px;
  padding: 2px 10px;
  font-weight: 600;
}

/* Progreso */
.progreso-barra :deep(.q-linear-progress__track) {
  opacity: 0.25;
}

/* ❤️ Botón favorito (corazón más grande) */
.favorite-btn {
  margin-right: 6px;
  color: #ff6b6b !important;
}
.favorite-btn :deep(.q-icon) {
  font-size: 28px;
}

/* 🎯 Botón VER CURSO con tu gradient nuevo */
.btn-ver-curso {
  padding: 0.8rem 1.6rem !important;
  background: linear-gradient(135deg, #ff6a3dea, #ca872ae1) !important;
  border-radius: 12px !important;
  color: #ffffff !important;
  font-size: 0.95rem !important;
  font-weight: 600 !important;
  text-transform: uppercase;
  box-shadow: 0 10px 25px rgba(255, 107, 61, 0.55) !important;
  border: none !important;
  position: relative;
  overflow: hidden;
}

.btn-ver-curso::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.35),
    transparent
  );
  transition: left 0.6s ease;
}

.btn-ver-curso:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 35px rgba(255, 107, 61, 0.8) !important;
}
.btn-ver-curso:hover::before {
  left: 100%;
}

/* Botón explorar cursos (estado vacío) */
.btn-explorar-cursos {
  padding: 0.8rem 1.8rem !important;
  background: linear-gradient(135deg, #ff6b6b, #ffb36b) !important;
  border-radius: 999px !important;
  color: #ffffff !important;
  font-weight: 600;
}

/* Estado “no hay cursos” */
.sin-cursos {
  position: relative;
  z-index: 2;
  color: #e0e6ff;
}

/* Responsivo */
@media (max-width: 768px) {
  .filtros-container {
    padding: 14px 12px;
  }
  .titulo-mis-cursos {
    font-size: 1.8rem;
  }
}
</style>

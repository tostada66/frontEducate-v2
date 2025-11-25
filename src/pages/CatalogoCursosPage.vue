<template>
  <q-page class="catalog-page q-pa-lg">
    <!-- Fondo animado tipo registro -->
    <div class="bubble-bg">
      <div class="bubble bubble-1"></div>
      <div class="bubble bubble-2"></div>
      <div class="bubble bubble-3"></div>
      <div class="bubble bubble-4"></div>
    </div>
    <div class="wave-bg">
      <div class="wave"></div>
    </div>

    <div class="catalog-container">
      <!-- 🧾 Título -->
      <div class="titulo-catalogo q-mb-xl">Catálogo</div>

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
            standout="bg-white text-primary"
            dense
            placeholder="Ej. Algoritmos"
            clearable
            debounce="300"
          />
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
            standout="bg-white text-primary"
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
            standout="bg-white text-primary"
            dense
            clearable
            placeholder="Selecciona nivel"
          />
        </div>

        <!-- Profesor (solo visible para admin) -->
        <div class="col-12 col-md-2" v-if="auth.isAdmin">
          <div class="q-mb-xs text-grey-7 flex items-center">
            <q-icon name="person" size="18px" class="q-mr-xs" color="purple" />
            <span class="filtro-label">Profesor</span>
          </div>
          <q-select
            v-model="filtros.profesor"
            :options="profesores"
            option-value="idusuario"
            option-label="nombre_completo"
            outlined
            rounded
            standout="bg-white text-primary"
            dense
            clearable
            emit-value
            map-options
            placeholder="Selecciona profesor"
          />
        </div>
      </div>

      <!-- 🧩 Grid de cursos -->
      <div v-if="loading" class="row justify-center q-mt-lg">
        <q-spinner-dots color="primary" size="40px" />
      </div>

      <div v-else class="row q-col-gutter-lg">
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

              <div class="q-mb-sm">
                <span class="info-label"> Profesor: </span>
                <span class="info-value">
                  {{
                    curso.profesor?.usuario?.nombres
                      ? curso.profesor.usuario.nombres +
                        " " +
                        curso.profesor.usuario.apellidos
                      : "No asignado"
                  }}
                </span>
              </div>

              <div class="q-mb-sm">
                <span class="info-label"> Descripción: </span>
                <span class="info-value">
                  {{ curso.descripcion || "Sin descripción" }}
                </span>
              </div>

              <div>
                <span class="info-label"> Duración: </span>
                <span class="info-value">
                  {{
                    curso.duracion_total
                      ? formatearDuracion(curso.duracion_total)
                      : "No definida"
                  }}
                </span>
              </div>
            </q-card-section>

            <!-- Acciones -->
            <q-card-actions align="right">
              <q-btn
                v-if="auth.isStudent"
                flat
                round
                color="red"
                size="lg"
                :icon="curso.matriculado ? 'favorite' : 'favorite_border'"
                @click="toggleMatricula(curso)"
              />
              <q-btn
                class="btn-ver-curso submit-button"
                unelevated
                label="Ver curso"
                @click="goCursoDetalle(curso.idcurso)"
              />
            </q-card-actions>
          </q-card>
        </div>
      </div>

      <!-- No hay cursos -->
      <div
        v-if="!loading && cursosFiltrados.length === 0"
        class="text-center text-grey q-mt-lg"
      >
        No hay cursos disponibles por el momento.
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { api } from "boot/axios";
import { useRouter, useRoute } from "vue-router";
import { useQuasar } from "quasar";
import { useAuthStore } from "src/stores/auth";

const $q = useQuasar();
const router = useRouter();
const route = useRoute();
const auth = useAuthStore();

const cursos = ref([]);
const categorias = ref([]);
const profesores = ref([]);
const loading = ref(false);

const filtros = ref({
  busqueda: "",
  categoria: null,
  nivel: null,
  profesor: null,
});

const nivelesConIcono = [
  { label: "Básico", value: "Básico", icon: "school" },
  { label: "Intermedio", value: "Intermedio", icon: "trending_up" },
  { label: "Avanzado", value: "Avanzado", icon: "workspace_premium" },
];

// 🔹 Normaliza texto (sin tildes, espacios ni mayúsculas)
function normalize(input) {
  if (input == null) return "";
  const str = typeof input === "string" ? input : String(input);
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

// 🕒 Formatear duración (segundos → h:mm:ss / m:ss / Xs)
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

// 🧠 Cargar cursos
async function loadCursos() {
  loading.value = true;
  try {
    const { data } = await api.get("/catalogo/cursos");
    cursos.value = Array.isArray(data.data) ? data.data : data;

    // categorías únicas
    categorias.value = [
      ...new Map(
        cursos.value
          .filter((c) => c.categoria)
          .map((c) => [c.categoria.idcategoria, c.categoria])
      ).values(),
    ];

    // profesores únicos
    profesores.value = [
      ...new Map(
        cursos.value
          .filter((c) => c.profesor)
          .map((c) => [
            c.profesor.idusuario,
            {
              idusuario: c.profesor.idusuario,
              nombre_completo:
                c.profesor.nombre_completo ||
                c.profesor.nombre ||
                `Profesor #${c.profesor.idprofesor}`,
            },
          ])
      ).values(),
    ];

    // prefiltrar por profesor si llega en la ruta
    if (route.params.idusuario) {
      filtros.value.profesor = parseInt(route.params.idusuario);
    }

    // marcar cursos matriculados si es estudiante
    if (auth.isStudent) {
      const { data: inscritos } = await api.get("/mis-cursos");
      const idsInscritos = inscritos.map((m) => m.idcurso);
      cursos.value.forEach((c) => {
        c.matriculado = idsInscritos.includes(c.idcurso);
      });
    }
  } catch (err) {
    console.error("❌ Error cargando cursos:", err);
    $q.notify({ type: "negative", message: "Error cargando cursos" });
  } finally {
    loading.value = false;
  }
}

async function toggleMatricula(curso) {
  if (!auth.isStudent) {
    $q.notify({
      type: "warning",
      message: "Debes iniciar sesión como estudiante",
    });
    return;
  }
  try {
    if (!curso.matriculado) {
      await api.post(`/cursos/${curso.idcurso}/inscribir`);
      curso.matriculado = true;
      $q.notify({ type: "positive", message: "Curso añadido a Mis cursos ❤️" });
    } else {
      await api.post(`/cursos/${curso.idcurso}/desuscribir`);
      curso.matriculado = false;
      $q.notify({ type: "warning", message: "Curso eliminado de Mis cursos" });
    }
  } catch (err) {
    console.error("❌ Error en matrícula:", err);
    $q.notify({ type: "negative", message: "No se pudo actualizar matrícula" });
  }
}

function goCursoDetalle(idcurso) {
  router.push({ name: "curso-detalle", params: { idcurso } });
}

function fixUrl(curso) {
  if (curso.imagen_url) return curso.imagen_url;
  if (curso.imagen) return `http://127.0.0.1:8000/storage/${curso.imagen}`;
  return "/images/curso-placeholder.png";
}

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
    const matchProfesor =
      !filtros.value.profesor ||
      curso.profesor?.idusuario === filtros.value.profesor;

    return matchBusqueda && matchCategoria && matchNivel && matchProfesor;
  });
});

onMounted(loadCursos);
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

/* 🌌 Fondo general con burbujas animadas (igual al registro) */
.catalog-page {
  min-height: 100vh;
  background: radial-gradient(circle at 20% 20%, #20104a, #050417 75%);
  position: relative;
  overflow-x: hidden;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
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

/* Onda inferior suave */
.wave-bg {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 210px;
  background: linear-gradient(180deg, transparent, rgba(255, 107, 107, 0.1));
  z-index: 0;
}

/* 🔹 Título principal */
.titulo-catalogo {
  position: relative;
  z-index: 2;
  font-size: 2.2rem;
  font-weight: 700;
  text-align: center;
  margin-bottom: 2rem;
  background: linear-gradient(135deg, #ffffff, #e08e2f, #ff6b6b);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* 🔹 Caja de filtros (tipo tarjeta de registro) */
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

/* Texto y fondo dentro de inputs/selects del filtro */
:deep(.filtros-container .q-field__control) {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.18);
}

/* 👇 CAMBIO: mantener oscuro cuando está enfocado / destacado */
:deep(.filtros-container .q-field--focused .q-field__control),
:deep(.filtros-container .q-field--highlighted .q-field__control) {
  background: rgba(255, 255, 255, 0.08) !important; /* no se pone blanco */
  border-color: #58beff !important; /* borde azul */
  box-shadow: 0 0 0 2px rgba(88, 190, 255, 0.4);
}

:deep(.filtros-container .q-field__native) {
  font-size: 0.95rem;
  color: #f5f7ff;
}

/* placeholder clarito */
:deep(.filtros-container .q-field__native::placeholder) {
  color: rgba(245, 247, 255, 0.6);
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

/* Badge de nivel con color de paleta */
:deep(.badge-nivel) {
  background: linear-gradient(135deg, var(--primary), var(--accent));
  color: #ffffff;
  border-radius: 999px;
  padding: 2px 10px;
  font-weight: 600;
}

/* ❤️ Botón favorito más grande */
:deep(.favorite-btn .q-icon) {
  font-size: 26px;
}
.favorite-btn {
  margin-right: 6px;
}

.btn-ver-curso {
  padding: 0.8rem 1.6rem !important;
  border-radius: 12px !important;
  border: none !important;
  text-transform: uppercase;
  font-weight: 600;
  font-size: 0.95rem;
  color: #ffffff !important;

  /* degradado rojizo-naranja */
  background: linear-gradient(135deg, #ff6a3dea, #ca872ae1) !important;
  box-shadow: 0 10px 25px rgba(255, 107, 61, 0.55) !important;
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
  box-shadow: 0 16px 35px rgba(202, 83, 47, 0.603) !important;
}

.btn-ver-curso:hover::before {
  left: 100%;
}

.btn-ver-curso:active {
  transform: translateY(0);
}

/* Texto de secciones internas del card */
:deep(.curso-card .q-card-section) {
  background: transparent;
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
  .titulo-catalogo {
    font-size: 1.8rem;
  }
}
</style>

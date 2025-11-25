<template>
  <q-page class="curso-page q-pa-none">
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

    <div class="curso-content">
      <!-- 🔷 Vista de profesor -->
      <div
        v-if="isProfesor"
        class="vista-profesor-bar text-white text-center q-pa-sm"
      >
        Vista previa del curso (Profesor)
      </div>

      <!-- 🖼️ Hero -->
      <div class="curso-hero">
        <img
          :src="fixUrlCurso(curso)"
          alt="Imagen del curso"
          class="curso-hero-img"
        />
        <div class="curso-hero-overlay">
          <div class="curso-titulo-container">
            <h2 class="curso-titulo">
              <span class="curso-label">Curso:</span>
              <span class="curso-nombre">{{ curso?.nombre }}</span>
            </h2>

            <div v-if="curso?.promedio_resenas" class="curso-rating">
              <q-rating
                v-model="curso.promedio_resenas"
                max="5"
                color="amber"
                size="1.2em"
                readonly
                icon="star"
                icon-half="star_half"
              />
              <span class="text-white text-caption q-ml-sm">
                {{ curso.promedio_resenas.toFixed(1) }} / 5
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 📋 Información del curso -->
      <div v-if="curso" class="curso-info-panel q-pa-lg">
        <!-- 🧱 Fila 1 (Categoría, Nivel, Duración total) -->
        <div class="row q-col-gutter-md q-mb-md">
          <!-- Categoría -->
          <div class="col-12 col-md-4 q-mb-sm info-item">
            <div>
              <div class="info-label">Categoría</div>
              <div class="info-value">
                {{ curso.categoria?.nombre || "Sin categoría" }}
              </div>
            </div>
          </div>

          <!-- Nivel -->
          <div class="col-12 col-md-4 q-mb-sm info-item">
            <div>
              <div class="info-label">Nivel</div>
              <div class="info-value">
                {{ curso.nivel || "General" }}
              </div>
            </div>
          </div>

          <!-- Duración total -->
          <div class="col-12 col-md-4 q-mb-sm info-item">
            <div>
              <div class="info-label">Duración total</div>
              <div class="info-value">
                {{ formatearDuracion(curso.duracion_total) }}
              </div>
            </div>
          </div>
        </div>

        <!-- 📝 Descripción -->
        <div class="q-mb-md info-item descripcion-item">
          <div>
            <div class="info-label">Descripción</div>
            <div class="info-value">
              {{ curso.descripcion || "Sin descripción" }}
            </div>
          </div>
        </div>

        <!-- 🔘 Botones -->
        <div class="row items-center q-gutter-md q-mt-md">
          <!-- Volver (rojizo/naranjoso) -->
          <q-btn
            color="white"
            text-color="primary"
            unelevated
            :label="volverLabel"
            class="boton-accion btn-volver"
            @click="goBack"
          />

          <!-- Unidades (verde) / Reseñas (amarillo) -->
          <q-btn
            v-for="option in tabs"
            :key="option.value"
            flat
            :label="option.label"
            class="boton-accion"
            :class="[
              'btn-tab',
              option.value === 'unidades' ? 'btn-unidades' : 'btn-resenas',
              { 'btn-tab-activo': currentTab === option.value },
            ]"
            @click="currentTab = option.value"
          />
        </div>
      </div>

      <!-- 🔍 Título y buscador -->
      <div v-if="currentTab === 'unidades'" class="q-pa-md seccion-unidades">
        <div class="text-h5 text-weight-bold q-mb-sm titulo-unidades">
          Unidades del curso
        </div>

        <q-input
          v-model="filtroNombre"
          outlined
          rounded
          dense
          placeholder="Buscar unidad por nombre"
          clearable
          debounce="300"
          class="buscador-unidades"
          input-class="text-white"
        />
      </div>

      <!-- 🧩 Listado de unidades -->
      <div v-if="currentTab === 'unidades'">
        <div
          v-if="curso && unidadesFiltradas.length"
          class="row q-col-gutter-lg q-pa-md"
          style="min-height: 60vh"
        >
          <div
            v-for="unidad in unidadesFiltradas"
            :key="unidad.idunidad"
            class="col-12 col-md-6 col-lg-4"
          >
            <q-card class="unidad-card shadow-3">
              <!-- IMG -->
              <div class="unidad-img-container">
                <img
                  :src="fixUrl(unidad)"
                  alt="Imagen unidad"
                  class="unidad-img"
                />
                <div class="unidad-overlay">
                  <div class="unidad-titulo">{{ unidad.titulo }}</div>
                </div>
              </div>

              <!-- INFO CARD -->
              <q-card-section class="scroll-content">
                <div class="q-mb-sm">
                  <span class="info-label">Curso:</span>
                  <span class="info-value">{{ curso?.nombre }}</span>
                </div>

                <div class="q-mb-sm">
                  <span class="info-label">Unidad:</span>
                  <span class="info-value">{{ unidad.titulo }}</span>
                </div>

                <div class="q-mb-sm">
                  <span class="info-label">Descripción:</span>
                  <span class="info-value">
                    {{ unidad.descripcion || "Sin descripción" }}
                  </span>
                </div>

                <!-- Duración -->
                <div class="q-mb-sm">
                  <span class="info-label">Duración:</span>
                  <span class="info-value">
                    {{ formatearDuracion(unidad.duracion_total) }}
                  </span>
                </div>
              </q-card-section>

              <q-separator />

              <q-card-actions align="right" class="q-pa-sm">
                <q-btn
                  color="white"
                  text-color="primary"
                  label="Ver clases"
                  class="q-mt-sm full-width btn-ver-clases"
                  @click="handleVerClases(unidad.idunidad)"
                />
              </q-card-actions>
            </q-card>
          </div>
        </div>

        <!-- 🚫 Sin unidades -->
        <div
          v-if="!loading && curso && unidadesFiltradas.length === 0"
          class="text-center sin-cursos q-mt-lg"
        >
          No se encontraron unidades para este curso.
        </div>
      </div>

      <!-- ⭐ Reseñas -->
      <div v-else-if="currentTab === 'resenas' && auth.isReady">
        <ResenasCurso
          v-if="curso"
          :idcurso="curso.idcurso"
          @actualizar-promedio="actualizarPromedio"
        />
      </div>

      <!-- ⏳ Loader -->
      <div class="row justify-center q-mt-lg" v-if="loading">
        <q-spinner-dots color="primary" size="40px" />
      </div>
    </div>

    <!-- 🔐 Modal invitado -->
    <q-dialog v-model="showLoginDialog" persistent>
      <q-card class="q-pa-md text-center" style="max-width: 400px">
        <q-icon name="lock" size="48px" color="primary" class="q-mb-sm" />
        <div class="text-h6 text-primary q-mb-xs">Inicia sesión</div>
        <div class="text-body2 text-grey-7 q-mb-md">
          Para acceder a las clases de este curso necesitas iniciar sesión o
          crear una cuenta gratuita.
        </div>
        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="grey" v-close-popup />
          <q-btn color="primary" label="Acceder" @click="goLogin" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- 💳 Modal suscripción (ESTILIZADO) -->
    <q-dialog v-model="showSubsDialog" persistent>
      <q-card class="subs-card text-center">
        <q-card-section>
          <div class="subs-icon-wrapper q-mb-sm">
            <q-icon name="credit_card" size="40px" color="white" />
          </div>
          <div class="subs-title q-mb-xs">Suscripción requerida</div>
          <div class="subs-text q-mb-md">
            Este curso está disponible solo para usuarios con una suscripción
            activa. Elige un plan para continuar.
          </div>
        </q-card-section>

        <q-card-actions align="right" class="subs-actions">
          <q-btn
            flat
            label="Cancelar"
            color="grey-4"
            text-color="white"
            v-close-popup
          />
          <q-btn
            unelevated
            label="Ver planes"
            class="btn-subs-planes"
            @click="goPlanes"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { api } from "boot/axios";
import { useRoute, useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { useAuthStore } from "src/stores/auth";
import ResenasCurso from "src/components/ResenasCurso.vue";

const $q = useQuasar();
const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const curso = ref(null);
const loading = ref(false);
const filtroNombre = ref("");
const showLoginDialog = ref(false);
const showSubsDialog = ref(false);
const currentTab = ref("unidades");

const tabs = [
  { label: "Unidades", value: "unidades" },
  { label: "Reseñas", value: "resenas" },
];

// Roles
const isProfesor = computed(() => auth.isProfessor);
const isAdmin = computed(() => auth.isAdmin);

// 🎯 FORMATEADOR DE TIEMPO
function formatearDuracion(segundos) {
  if (!segundos || segundos === 0) return "0s";

  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  const s = segundos % 60;

  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  if (m > 0) {
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  return `${s}s`;
}

// 📦 Cargar curso
async function loadCurso() {
  loading.value = true;
  try {
    const endpoint = auth.isAuthed
      ? `/cursos/${route.params.idcurso}`
      : `/catalogo/cursos/${route.params.idcurso}`;
    const { data } = await api.get(endpoint);
    curso.value = data;
  } catch (err) {
    console.error("❌ Error cargando curso:", err);
    $q.notify({ type: "negative", message: "Error cargando curso" });
  } finally {
    loading.value = false;
  }
}

// 🟡 Actualizar promedio
function actualizarPromedio(nuevoPromedio) {
  if (!curso.value) return;
  curso.value = { ...curso.value, promedio_resenas: nuevoPromedio };
}

// 🖼️ Imagenes
function fixUrl(unidad) {
  if (unidad.imagen_url) return unidad.imagen_url;
  if (unidad.imagen) return `http://127.0.0.1:8000/storage/${unidad.imagen}`;
  return "/images/unidad-placeholder.png";
}
function fixUrlCurso(cursoObj) {
  if (!cursoObj) return "/images/curso-placeholder.png";
  if (cursoObj.imagen_url) return cursoObj.imagen_url;
  if (cursoObj.imagen)
    return `http://127.0.0.1:8000/storage/${cursoObj.imagen}`;
  return "/images/curso-placeholder.png";
}

// 🔙 Volver
const volverLabel = computed(() =>
  isAdmin.value
    ? "Volver al Panel de Cursos"
    : isProfesor.value
    ? "Volver a Mis Cursos"
    : "Volver a Cursos"
);

function goBack() {
  if (isAdmin.value) router.push({ name: "admin-cursos-pendientes" });
  else if (isProfesor.value) router.push({ name: "cursos-list" });
  else router.push({ name: "catalogo-cursos" });
}

// 📘 Ver clases
function handleVerClases(idunidad) {
  if (!auth.isAuthed) {
    showLoginDialog.value = true;
    return;
  }
  if (auth.isStudent && !auth.hasSubscription) {
    showSubsDialog.value = true;
    return;
  }

  const destino = auth.isProfessor
    ? "profesor-unidad-detalle"
    : auth.isAdmin
    ? "admin-unidad-detalle"
    : "unidad-detalle";

  router.push({
    name: destino,
    params: { idcurso: route.params.idcurso, idunidad },
  });
}

// 🔗 Redirecciones
function goLogin() {
  showLoginDialog.value = false;
  router.push({ name: "login" });
}
function goPlanes() {
  showSubsDialog.value = false;
  router.push({ name: "planes" });
}

// 🔍 Filtro de unidades
const unidadesFiltradas = computed(() => {
  if (!curso.value || !curso.value.unidades) return [];
  const search = filtroNombre.value.toLowerCase().trim();
  return curso.value.unidades.filter((u) =>
    u.titulo?.toLowerCase().includes(search)
  );
});

onMounted(() => loadCurso());
</script>

<style scoped>
/* 🎨 Paleta base (misma que las otras pantallas) */
:root {
  --primary: #b83a2d;
  --accent: #ff6b6b;
  --secondary: #ecf0f1;
  --bg-dark: #111836;
  --bg-card: #19193b;
}

/* 🌌 Fondo general con burbujas animadas */
.curso-page {
  min-height: 100vh;
  background: radial-gradient(circle at 20% 20%, #20104a, #050417 75%);
  position: relative;
  overflow-x: hidden;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

.curso-content {
  position: relative;
  z-index: 2;
}

/* Barra de vista profesor */
.vista-profesor-bar {
  background: linear-gradient(90deg, var(--primary), var(--accent));
  font-weight: 600;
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

@keyframes wave {
  0%,
  100% {
    transform: translateX(-50%);
  }
  50% {
    transform: translateX(0%);
  }
}

/* 🖼 Hero */
.curso-hero {
  position: relative;
  width: 100%;
  height: 260px;
  overflow: hidden;
}
.curso-hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.curso-hero-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 20px 24px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.6), transparent);
}

/* 🔹 Título Curso */
.curso-titulo {
  font-size: 2.4rem;
  font-weight: 800;
  margin: 0 0 4px 0;
  color: #ffffff;
}
.curso-label {
  opacity: 0.9;
  margin-right: 6px;
}
.curso-nombre {
  font-weight: 900;
}

/* Panel info */
.curso-info-panel {
  background: rgba(25, 25, 59, 0.9);
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
  color: #f5f7ff;
}

/* Botones de acciones */
.boton-accion {
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.9rem;
  padding: 8px 22px;
  transition: 0.2s;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Volver -> rojizo / naranjoso */
.btn-volver {
  background: linear-gradient(135deg, #c0392b, #e67e22) !important;
  color: #ffffff !important;
  box-shadow: 0 10px 24px rgba(192, 57, 43, 0.7);
  border: none !important;
}
.btn-volver:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 30px rgba(192, 57, 43, 0.85);
}

/* Tabs base */
.btn-tab {
  border: none !important;
}

/* Unidades -> verde */
.btn-unidades {
  background: linear-gradient(135deg, #2ecc71, #27ae60) !important;
  color: #ffffff !important;
  box-shadow: 0 10px 24px rgba(39, 174, 96, 0.7);
}

/* Reseñas -> amarillo */
.btn-resenas {
  background: linear-gradient(135deg, #f1c40f, #f39c12) !important;
  color: #4a2900 !important;
  box-shadow: 0 10px 24px rgba(243, 156, 18, 0.7);
}

/* Estado activo de cualquiera de los tabs */
.btn-tab-activo {
  transform: translateY(-2px);
  filter: brightness(1.05);
}

/* Info items */
.info-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.info-label {
  font-weight: 600;
  color: #fceeff;
  margin-bottom: 2px;
  font-size: 1rem;
}
.info-value {
  color: #ffffff;
  font-size: 1.25rem;
}

/* Descripción alineada con el resto */
.descripcion-item {
  margin-top: 4px;
}

/* Sección Unidades */
.seccion-unidades {
  color: #f5f7ff;
}
.titulo-unidades {
  color: #ffd6a0;
}

/* Cards de unidades */
.unidad-card {
  border-radius: 14px;
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
  background: rgba(25, 25, 59, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.18);
}
.unidad-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 18px 38px rgba(0, 0, 0, 0.6);
}
.unidad-img-container {
  position: relative;
  width: 100%;
  height: 160px;
  overflow: hidden;
}
.unidad-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}
.unidad-card:hover .unidad-img {
  transform: scale(1.08);
}
.unidad-overlay {
  position: absolute;
  bottom: 0;
  width: 100%;
  padding: 8px 12px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.75), transparent);
}
.unidad-titulo {
  color: #fff;
  font-size: 1.05rem;
  font-weight: 600;
}

/* Botón Ver clases (rojizo como los otros) */
.btn-ver-clases {
  border-radius: 999px;
  background: rgba(253, 95, 84, 0.822) !important;
  color: #ffffff !important;
}
.btn-ver-clases:hover {
  transform: translateY(-1px);
}

/* Texto de secciones internas del card */
:deep(.unidad-card .q-card-section) {
  background: transparent;
}

/* Estado “no hay cursos” */
.sin-cursos {
  color: #e0e6ff;
}

/* 🔒 Dialog de suscripción estilizado */
.subs-card {
  max-width: 420px;
  border-radius: 20px;
  background: rgba(25, 25, 59, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 22px 45px rgba(0, 0, 0, 0.8);
  color: #ffffff;
  backdrop-filter: blur(18px);
}

.subs-icon-wrapper {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #eb7a46cb, #b83a2d);
}

.subs-title {
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: 0.5px;
  color: #ffedd5;
}

.subs-text {
  font-size: 0.96rem;
  color: rgba(255, 255, 255, 0.78);
}

/* acciones */
.subs-actions {
  padding: 0 18px 14px 18px;
}

/* Botón naranja principal */
.btn-subs-planes {
  color: #ffffff !important;
  background: linear-gradient(135deg, #ff6a3dea, #ca872ae1) !important;

  border-radius: 999px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  padding: 6px 20px;
  position: relative;
  overflow: hidden;
}
.btn-subs-planes::after {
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
.btn-subs-planes:hover::after {
  opacity: 1;
}
.btn-subs-planes:hover {
  transform: translateY(-1px);
}

/* Responsive pequeño */
@media (max-width: 768px) {
  .curso-titulo {
    font-size: 2rem;
  }
  .info-value {
    font-size: 1.1rem;
  }

  /* 🔎 Buscador "Unidades del curso" – mismo fondo siempre */
  .seccion-unidades :deep(.q-field__control) {
    background: linear-gradient(90deg, #4b418b, #6a60ac);
    border-radius: 16px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.06);
    transition: border-color 0.2s, box-shadow 0.2s;
  }

  .seccion-unidades :deep(.q-field--focused .q-field__control) {
    background: linear-gradient(90deg, #221c4a, #322b63);
    border-color: #42a5ff;
    box-shadow: 0 0 0 2px rgba(66, 165, 255, 0.8);
  }

  .seccion-unidades :deep(.q-field__native),
  .seccion-unidades :deep(.q-field__input),
  .seccion-unidades :deep(input),
  .seccion-unidades :deep(textarea) {
    color: #ffffff !important;
  }

  .seccion-unidades :deep(input::placeholder) {
    color: rgba(255, 255, 255, 0.6) !important;
  }

  .seccion-unidades :deep(.q-field__append .q-icon),
  .seccion-unidades :deep(.q-field__prepend .q-icon) {
    color: rgba(255, 255, 255, 0.7);
  }
}
</style>

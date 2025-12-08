<template>
  <!-- ✅ Esperar a que el auth esté listo -->
  <q-layout v-if="auth.isReady" view="hHh Lpr lFf" class="layout-root">
    <!-- HEADER -->
    <q-header
      v-if="$route.meta.hideHeader !== true"
      elevated
      class="header-neon"
    >
      <q-toolbar class="relative-position header-toolbar">
        <!-- Botón menú lateral -->
        <q-btn
          v-if="shouldShowDrawer"
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          @click="toggleLeftDrawer"
        />

        <!-- 🔙 Flecha volver -->
        <div v-if="mostrarBotonVolver" class="q-ml-sm q-mr-sm">
          <BotonVolver />
        </div>

        <!-- Título -->
        <q-toolbar-title class="titulo-neon">EduPlatform</q-toolbar-title>

        <q-space />

        <!-- 🔔 CAMPANITA DE NOTIFICACIONES -->
        <q-btn
          v-if="auth.isAuthed"
          flat
          round
          dense
          icon="notifications"
          @click="goNotificaciones"
          class="q-mr-sm"
        >
          <q-badge
            v-if="notiStore.totalNoLeidas > 0"
            color="red"
            floating
            :label="notiStore.totalNoLeidas"
          />
        </q-btn>

        <!-- Usuario -->
        <div class="row items-center q-gutter-sm header-user">
          <div v-if="auth.user" class="usuario-nombre">
            {{ auth.user?.nombres || auth.user?.name || "Usuario" }}
          </div>

          <q-btn
            v-if="auth.isAuthed"
            flat
            dense
            icon="person"
            label="Perfil"
            @click="goProfile"
          />

          <q-btn
            v-if="auth.isAuthed"
            flat
            dense
            icon="logout"
            label="Cerrar sesión"
            :loading="loggingOut"
            @click="doLogout"
          />
        </div>
      </q-toolbar>
    </q-header>

    <!-- DRAWER -->
    <q-drawer
      v-if="shouldShowDrawer"
      v-model="leftDrawerOpen"
      show-if-above
      behavior="desktop"
      class="drawer-modern"
    >
      <div class="drawer-container q-pa-md">
        <q-item-label header class="menu-header">Menú</q-item-label>

        <!-- 🔝 INICIO PARA ADMIN / PROFESOR -->
        <template v-if="auth.isAuthed && !auth.isStudent">
          <q-item clickable @click="goInicioGenerico">
            <q-item-section avatar>
              <q-icon
                :name="
                  auth.isAdmin
                    ? 'admin_panel_settings'
                    : auth.isProfessor
                    ? 'person_outline'
                    : 'person'
                "
                color="cyan-4"
              />
            </q-item-section>
            <q-item-section class="menu-item">Inicio</q-item-section>
          </q-item>

          <q-separator dark />
        </template>

        <!-- 👑 ADMIN -->
        <template v-if="auth.isAdmin">
          <!-- 🔔 Solicitudes Profesores con badge abajo -->
          <q-item clickable @click="goSolicitudes">
            <q-item-section avatar>
              <q-icon name="groups" color="teal-3" />
            </q-item-section>
            <q-item-section class="menu-item">
              <div class="column">
                <span>Solicitudes Profesores</span>
                <q-badge
                  v-if="resumenNotis.solicitudes > 0"
                  color="red"
                  class="menu-badge q-mt-xs"
                  :label="resumenNotis.solicitudes"
                />
              </div>
            </q-item-section>
          </q-item>

          <!-- 🔔 Cursos Pendientes con badge abajo -->
          <q-item clickable @click="goCursosPendientes">
            <q-item-section avatar>
              <q-icon name="school" color="deep-orange-4" />
            </q-item-section>
            <q-item-section class="menu-item">
              <div class="column">
                <span>Cursos Pendientes</span>
                <q-badge
                  v-if="resumenNotis.cursos > 0 || resumenNotis.curso > 0"
                  color="red"
                  class="menu-badge q-mt-xs"
                  :label="resumenNotis.cursos || resumenNotis.curso"
                />
              </div>
            </q-item-section>
          </q-item>

          <!-- 🔔 Pagos a Profesores con badge abajo -->
          <q-item clickable @click="goPagosProfesores">
            <q-item-section avatar>
              <q-icon name="payments" color="light-green-4" />
            </q-item-section>
            <q-item-section class="menu-item">
              <div class="column">
                <span>Pagos a Profesores</span>
                <q-badge
                  v-if="resumenNotis.pagos > 0"
                  color="red"
                  class="menu-badge q-mt-xs"
                  :label="resumenNotis.pagos"
                />
              </div>
            </q-item-section>
          </q-item>

          <q-item clickable @click="goCursosAdmin">
            <q-item-section avatar>
              <q-icon name="library_books" color="blue-4" />
            </q-item-section>
            <q-item-section class="menu-item">
              Todos los Cursos
            </q-item-section>
          </q-item>

          <!-- 🎮 Juegos Base -->
          <q-item clickable @click="goJuegosAdmin">
            <q-item-section avatar>
              <q-icon name="sports_esports" color="pink-4" />
            </q-item-section>
            <q-item-section class="menu-item">Juegos Base</q-item-section>
          </q-item>
        </template>

        <!-- 👨‍🏫 PROFESOR -->
        <template v-if="auth.isProfessor">
          <q-item clickable @click="goCursos">
            <q-item-section avatar>
              <q-icon name="school" color="cyan-4" />
            </q-item-section>
            <q-item-section class="menu-item">Mis Cursos</q-item-section>
          </q-item>

          <q-item clickable @click="goLicencias">
            <q-item-section avatar>
              <q-icon name="workspace_premium" color="teal-3" />
            </q-item-section>
            <q-item-section class="menu-item">
              <div class="column">
                <span>Licencias y Revisión</span>
                <q-badge
                  v-if="licenciasPendientes > 0"
                  color="red"
                  class="menu-badge q-mt-xs"
                  :label="licenciasPendientes"
                />
              </div>
            </q-item-section>
          </q-item>
        </template>

        <!-- 🎓 ESTUDIANTE -->
        <template v-if="auth.isStudent">
          <!-- 👉 Inicio (Dashboard estudiante) -->
          <q-item clickable @click="goEstudianteInicio">
            <q-item-section avatar>
              <q-icon name="home" color="cyan-4" />
            </q-item-section>
            <q-item-section class="menu-item">Inicio</q-item-section>
          </q-item>

          <!-- 👉 Perfil -->
          <q-item clickable @click="goProfile">
            <q-item-section avatar>
              <q-icon name="person" color="cyan-4" />
            </q-item-section>
            <q-item-section class="menu-item">Mi Perfil</q-item-section>
          </q-item>

          <q-separator dark />

          <q-item clickable @click="goCatalogo">
            <q-item-section avatar>
              <q-icon name="library_books" color="cyan-4" />
            </q-item-section>
            <q-item-section class="menu-item">Catálogo</q-item-section>
          </q-item>

          <q-item clickable @click="goMisCursos">
            <q-item-section avatar>
              <q-icon name="favorite" color="red-4" />
            </q-item-section>
            <q-item-section class="menu-item">Mis Cursos</q-item-section>
          </q-item>

          <q-item clickable @click="goHistorialSuscripciones">
            <q-item-section avatar>
              <q-icon name="receipt_long" color="blue-4" />
            </q-item-section>
            <q-item-section class="menu-item">
              Historial Suscripciones
            </q-item-section>
          </q-item>
        </template>

        <q-separator dark />

        <!-- Facturas -->
        <q-item v-if="auth.isAuthed" clickable @click="goHistorialFacturas">
          <q-item-section avatar>
            <q-icon name="receipt" color="pink-3" />
          </q-item-section>
          <q-item-section class="menu-item">
            Historial de Facturas
          </q-item-section>
        </q-item>

        <q-separator dark />

        <!-- Cerrar Sesión -->
        <q-item v-if="auth.isAuthed" clickable @click="doLogout">
          <q-item-section avatar>
            <q-icon name="logout" color="grey-5" />
          </q-item-section>
          <q-item-section class="menu-item">Cerrar Sesión</q-item-section>
        </q-item>
      </div>
    </q-drawer>

    <!-- CONTENIDO PRINCIPAL -->
    <q-page-container class="main-bg">
      <router-view />
    </q-page-container>
  </q-layout>

  <!-- Loader -->
  <div
    v-else
    class="row justify-center items-center q-pa-xl"
    style="height: 100vh"
  >
    <q-spinner color="blue-4" size="40px" />
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useAuthStore } from "src/stores/auth";
import { useNotificationStore } from "src/stores/notification-store";
import { api } from "boot/axios";
import { useQuasar } from "quasar";
import BotonVolver from "src/components/BotonVolver.vue";

defineOptions({ name: "MainLayout" });

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();
const $q = useQuasar();

const notiStore = useNotificationStore();

const leftDrawerOpen = ref(false);
const loggingOut = ref(false);

// 👀 Atajo para usar el resumen en el template
const resumenNotis = computed(() => notiStore.resumen || {});

// 🔢 Contador específico para "Licencias y Revisión"
const licenciasPendientes = computed(() => {
  const r = resumenNotis.value;
  return (r.licencias || 0) + (r.ediciones || 0);
});

// 🔹 Al montar el layout, solo nos aseguramos de tener el usuario cargado
onMounted(async () => {
  await nextTick();

  if (auth.isAuthed && !auth.user) {
    await auth.fetchMe();
  }
});

/**
 * 🔔 Cargar notificaciones automáticamente
 */
watch(
  () => auth.isAuthed,
  async (isAuthed) => {
    if (isAuthed) {
      await Promise.all([notiStore.fetchResumen(), notiStore.fetchLista()]);

      if (notiStore.totalNoLeidas > 0) {
        $q.notify({
          type: "info",
          message: `Tienes ${notiStore.totalNoLeidas} notificaciones nuevas`,
          position: "top-right",
          timeout: 4000,
        });
      }
    } else {
      notiStore.resetStore();
    }
  },
  { immediate: true }
);

const shouldShowDrawer = computed(() => {
  if (!auth.isAuthed && route.meta.public) return false;
  if (route.meta.hideDrawer) return false;
  return true;
});

const mostrarBotonVolver = computed(() => {
  const ocultarEn = [
    "login",
    "register",
    "portada",
    "index",
    "catalogo-cursos",
    "admin-dashboard",
    "profesor-dashboard",
  ];
  return !ocultarEn.includes(route.name);
});

// refrescar layout visual
watch(
  () => [route.fullPath, leftDrawerOpen.value, auth.isAuthed],
  async () => {
    await nextTick();
    if ($q.layout) $q.layout.refresh();
  }
);

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}

/**
 * 🔝 Inicio genérico (admin/profesor/estudiante)
 */
function goInicioGenerico() {
  if (auth.isAdmin) router.push({ name: "admin-dashboard" });
  else if (auth.isProfessor) router.push({ name: "profesor-dashboard" });
  else if (auth.isStudent) router.push({ name: "estudiante-dashboard" });
}

/**
 * 🏠 Inicio estudiante (dashboard)
 */
function goEstudianteInicio() {
  router.push({ name: "estudiante-dashboard" });
}

/**
 * 👤 Perfil
 */
function goProfile() {
  if (!auth.user) return;
  if (auth.isProfessor) router.push({ name: "profesor-profile" });
  else if (auth.isStudent) router.push({ name: "profile-view" });
  else if (auth.isAdmin) router.push({ name: "admin-dashboard" });
}

// 🔔 Ir a la página de notificaciones
function goNotificaciones() {
  router.push({ name: "notificaciones" });
}

// ========================
// Navegación menú + marcar leídas
// ========================

async function goSolicitudes() {
  const r = resumenNotis.value;
  if ((r.solicitudes || 0) > 0) {
    await notiStore.marcarLeidasPorCategorias(["solicitudes"]);
  }
  router.push({ name: "admin-solicitudes" });
}

async function goCursosPendientes() {
  const r = resumenNotis.value;
  const categorias = [];
  if ((r.cursos || 0) > 0) categorias.push("cursos");
  if ((r.curso || 0) > 0) categorias.push("curso");

  if (categorias.length > 0) {
    await notiStore.marcarLeidasPorCategorias(categorias);
  }

  router.push({ name: "admin-cursos-pendientes" });
}

async function goPagosProfesores() {
  const r = resumenNotis.value;
  if ((r.pagos || 0) > 0) {
    await notiStore.marcarLeidasPorCategorias(["pagos"]);
  }
  router.push({ name: "admin-pagos-profesores" });
}

function goCursosAdmin() {
  router.push({ name: "admin-cursos-list" });
}

function goJuegosAdmin() {
  router.push({ name: "juegos-admin" });
}

function goCursos() {
  router.push({ name: "cursos-list" });
}

async function goLicencias() {
  const r = resumenNotis.value;
  const categorias = [];
  if ((r.licencias || 0) > 0) categorias.push("licencias");
  if ((r.ediciones || 0) > 0) categorias.push("ediciones");

  if (categorias.length > 0) {
    await notiStore.marcarLeidasPorCategorias(categorias);
  }

  router.push({ name: "profesor-cursos-licencias" });
}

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

async function doLogout() {
  loggingOut.value = true;
  try {
    await api.post("/logout").catch(() => {});
  } finally {
    auth.logout();
    loggingOut.value = false;
    router.replace({ name: "login" });
  }
}
</script>

<style scoped>
/* 🌌 ROOT: mismo mood que la portada */
.layout-root {
  background-color: #030712;
  background-image: radial-gradient(circle at 25% 25%, #0a0f1d, #030712 80%);
  color: #ffffff;
  position: relative;
  overflow: hidden;
}

/* capa animada suave tipo portada */
.layout-root::before {
  content: "";
  position: fixed;
  inset: -40%;
  background: radial-gradient(
      circle at 30% 30%,
      rgba(0, 120, 255, 0.22),
      transparent 55%
    ),
    radial-gradient(circle at 70% 65%, rgba(255, 0, 120, 0.15), transparent 60%),
    radial-gradient(circle at 45% 90%, rgba(0, 255, 200, 0.14), transparent 55%);
  background-blend-mode: screen;
  filter: blur(60px);
  opacity: 0.85;
  pointer-events: none;
  animation: layoutGlow 26s ease-in-out infinite alternate;
  z-index: -1;
}

@keyframes layoutGlow {
  0% {
    transform: scale(1) translate3d(0, 0, 0);
  }
  50% {
    transform: scale(1.06) translate3d(-18px, -10px, 0);
  }
  100% {
    transform: scale(1.02) translate3d(20px, 14px, 0);
  }
}

/* 🌈 HEADER */
.header-neon {
  background-color: #0a0f1d;
  box-shadow: 0 0 22px rgba(0, 120, 255, 0.45);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  z-index: 2000 !important;
  backdrop-filter: blur(10px);
}

.header-toolbar {
  padding-inline: 18px;
}

/* ✨ Título EduPlatform */
.titulo-neon {
  font-weight: 900;
  font-size: 1.35rem;
  color: #ffffff;
  text-shadow: 0 0 12px rgba(0, 180, 255, 0.9), 0 0 26px rgba(0, 120, 255, 0.9);
  animation: pulseGlow 3s infinite ease-in-out;
}

@keyframes pulseGlow {
  0%,
  100% {
    text-shadow: 0 0 12px rgba(169, 221, 243, 0.85),
      0 0 22px rgba(135, 182, 235, 0.9);
  }
  50% {
    text-shadow: 0 0 20px rgba(181, 194, 236, 0.9),
      0 0 40px rgba(170, 205, 238, 0.95);
  }
}

/* 👤 Usuario */
.header-user {
  margin-left: auto;
}

.usuario-nombre {
  color: #e1f5fe;
  font-weight: 600;
  text-shadow: 0 0 6px rgba(0, 150, 255, 0.85);
  max-width: 180px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 🔘 Botones Header */
.q-header .q-btn {
  color: #ffffff !important;
  text-transform: uppercase;
  transition: all 0.25s;
}
.q-header .q-btn:hover {
  transform: scale(1.06);
  text-shadow: 0 0 8px rgba(0, 200, 255, 0.9);
}

/* 🟦 Drawer */
.drawer-modern {
  width: 240px;
  display: flex;
  flex-direction: column;
  background: none !important;
  padding: 0;
  overflow: hidden;
}

.drawer-container {
  height: 100%;
  background: linear-gradient(180deg, #071322 0%, #040915 60%, #02040a 100%);
  color: #e3f2fd;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  box-shadow: inset -5px 0 22px rgba(0, 120, 255, 0.25);
  border-right: 1px solid rgba(0, 120, 255, 0.3);
}

/* Título del menú */
.menu-header {
  color: #80d8ff;
  font-weight: 700;
  text-shadow: 0 0 10px rgba(128, 216, 255, 0.9);
}

/* Ítems del menú */
.menu-item {
  font-weight: 600;
  color: #e1f5fe;
  transition: all 0.3s ease;
}

/* badge chiquito del menú */
.menu-badge {
  align-self: flex-start;
  font-size: 0.65rem;
  padding: 2px 6px;
}

/* Hover */
.q-item:hover {
  background: rgba(0, 120, 255, 0.18);
  box-shadow: 0 0 12px rgba(0, 120, 255, 0.55),
    inset 0 0 12px rgba(255, 0, 120, 0.3);
  border-radius: 10px;
  transform: scale(1.02);
}
.q-item:hover .menu-item {
  color: #ffffff;
  text-shadow: 0 0 10px rgba(0, 255, 200, 0.9), 0 0 20px rgba(0, 120, 255, 0.95);
}

/* Íconos con brillo */
.q-item__section--avatar .q-icon {
  transition: all 0.3s ease;
  filter: brightness(1.3) drop-shadow(0 0 5px rgba(255, 255, 255, 0.3));
}
.q-item:hover .q-icon {
  transform: scale(1.1);
  filter: brightness(1.7) drop-shadow(0 0 10px rgba(0, 255, 200, 0.8))
    drop-shadow(0 0 15px rgba(0, 120, 255, 0.7));
}

/* 🌌 Fondo de las páginas */
.main-bg {
  min-height: 100vh;
  background: transparent;
  color: white;
  overflow-x: hidden;
}

/* Scrollbar */
::-webkit-scrollbar {
  width: 10px;
}
::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #0078ff, #00bcd4);
  border-radius: 10px;
}
::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #00e5ff, #00ffc8);
}

/* Tablets */
@media (max-width: 1024px) {
  .titulo-neon {
    font-size: 1.15rem;
  }

  .header-toolbar {
    padding-inline: 12px;
  }

  .usuario-nombre {
    max-width: 140px;
  }
}

/* Celulares */
@media (max-width: 768px) {
  .header-toolbar {
    flex-wrap: wrap;
    row-gap: 4px;
  }

  .titulo-neon {
    font-size: 1.05rem;
  }

  .usuario-nombre {
    display: none;
  }

  .q-header .q-btn {
    font-size: 0.75rem;
    padding: 0 6px;
  }

  .drawer-modern {
    width: 220px;
  }
}

/* Celulares muy pequeños */
@media (max-width: 480px) {
  .q-header .q-btn {
    font-size: 0.7rem;
    padding: 0 4px;
  }

  .titulo-neon {
    font-size: 0.98rem;
  }
}
</style>

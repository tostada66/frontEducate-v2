<template>
  <q-page class="admin-dashboard-page q-pa-md">
    <!-- 🔮 Fondo animado -->
    <div class="bubble-bg">
      <div class="bubble bubble-1"></div>
      <div class="bubble bubble-2"></div>
      <div class="bubble bubble-3"></div>
      <div class="bubble bubble-4"></div>
    </div>

    <div class="wave-bg">
      <div class="wave"></div>
    </div>

    <!-- 🌌 Contenido principal encima del fondo -->
    <div class="dashboard-inner">
      <!-- 🌌 Hero centrado limpio -->
      <div
        class="hero-admin-clean column items-center justify-center q-pt-xl q-pb-lg"
      >
        <div class="text-h3 hero-title-glow q-mb-sm">
          🧭 Panel del Administrador
        </div>
        <div class="text-subtitle1 hero-subtitle-light">
          Gestiona profesores, estudiantes, cursos, finanzas y más.
        </div>
      </div>

      <!-- 👥 Sección: Gestión de Usuarios -->
      <div class="section-title q-mt-xl">👥 Gestión de Usuarios</div>
      <div class="row justify-center q-col-gutter-lg q-mb-xl q-mt-sm">
        <div
          v-for="item in gestionUsuarios"
          :key="item.label"
          class="col-12 col-sm-6"
        >
          <q-card
            class="dashboard-card"
            @click="$router.push({ name: item.route })"
          >
            <q-card-section class="text-center">
              <q-icon
                :name="item.icon"
                :color="item.color"
                size="70px"
                class="icon-glow"
              />
              <div class="text-h6 text-white q-mt-sm">{{ item.label }}</div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- 📘 Sección: Gestión de Contenido -->
      <div class="section-title q-mt-xl">📚 Gestión de Contenido</div>
      <div class="row justify-center q-col-gutter-lg q-mb-xl q-mt-sm">
        <div
          v-for="item in gestionContenido"
          :key="item.label"
          class="col-12 col-sm-6 col-md-4"
        >
          <q-card
            class="dashboard-card"
            @click="$router.push({ name: item.route })"
          >
            <q-card-section class="text-center">
              <q-icon
                :name="item.icon"
                :color="item.color"
                size="70px"
                class="icon-glow"
              />
              <div class="text-h6 text-white q-mt-sm">{{ item.label }}</div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- 💵 Sección: Finanzas -->
      <div class="section-title q-mt-xl">💰 Finanzas</div>
      <div class="row justify-center q-col-gutter-lg q-mb-xl q-mt-sm">
        <div v-for="item in finanzas" :key="item.label" class="col-12 col-sm-6">
          <q-card
            class="dashboard-card"
            @click="$router.push({ name: item.route })"
          >
            <q-card-section class="text-center">
              <q-icon
                :name="item.icon"
                :color="item.color"
                size="70px"
                class="icon-glow"
              />
              <div class="text-h6 text-white q-mt-sm">{{ item.label }}</div>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
const gestionUsuarios = [
  {
    label: "Profesores",
    icon: "school",
    color: "light-blue-5",
    route: "admin-profesores",
  },
  {
    label: "Estudiantes",
    icon: "group",
    color: "teal-4",
    route: "admin-estudiantes",
  },
];

const gestionContenido = [
  {
    label: "Solicitudes Profesores",
    icon: "groups",
    color: "cyan-5",
    route: "admin-solicitudes",
  },
  {
    label: "Cursos Pendientes",
    icon: "menu_book",
    color: "amber-5",
    route: "admin-cursos-pendientes",
  },
  {
    label: "Cursos Generales",
    icon: "grid_view",
    color: "deep-purple-5",
    route: "cursos-list",
  },
];

const finanzas = [
  {
    label: "Pagos a Profesores",
    icon: "paid",
    color: "light-green-5",
    route: "admin-pagos-profesores",
  },
  {
    label: "Historial de Facturas",
    icon: "receipt_long",
    color: "red-5",
    route: "facturas-historial",
  },
  {
    label: "Suscripciones",
    icon: "workspace_premium",
    color: "amber-4",
    route: "admin-suscripciones",
  },
];
</script>

<style lang="scss" scoped>
// 🎨 Paleta compartida
$primary: #b83a2d;
$accent: #ff6b6b;
$secondary: #ecf0f1;
$bg-dark: #111836;
$bg-card: #19193b;

/* 🌌 Fondo general */
.admin-dashboard-page {
  min-height: 100vh;
  background: radial-gradient(circle at 15% 0%, #222b55, $bg-dark 70%);
  color: #fff;
  position: relative;
  overflow: hidden;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

/* Contenido encima del fondo animado */
.dashboard-inner {
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
  z-index: 2;
}

/* ---------- Fondo burbujas ---------- */
.bubble-bg {
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}

.bubble {
  position: absolute;
  border-radius: 50%;
  opacity: 0.22;
  animation: bubbleFloat 20s infinite ease-in-out;

  &.bubble-1 {
    width: 140px;
    height: 140px;
    background: radial-gradient(circle, $accent, $primary);
    left: 8%;
    top: 10%;
  }

  &.bubble-2 {
    width: 110px;
    height: 110px;
    background: radial-gradient(circle, #f39c12, $accent);
    right: 8%;
    top: 22%;
    animation-delay: 4s;
  }

  &.bubble-3 {
    width: 260px;
    height: 260px;
    background: radial-gradient(circle, $primary, $bg-card);
    right: 14%;
    bottom: -10%;
    animation-delay: 8s;
  }

  &.bubble-4 {
    width: 90px;
    height: 90px;
    background: radial-gradient(circle, $accent, transparent);
    left: 25%;
    bottom: 12%;
    animation-delay: 12s;
  }
}

@keyframes bubbleFloat {
  0%,
  100% {
    transform: translateY(100vh) scale(0.8) rotate(0deg);
    opacity: 0;
  }
  20% {
    opacity: 0.38;
  }
  50% {
    transform: translateY(0) scale(1);
    opacity: 0.48;
  }
  80% {
    opacity: 0.28;
  }
  100% {
    transform: translateY(-25vh) scale(1.08) rotate(360deg);
    opacity: 0;
  }
}

/* ---------- Ondas inferiores ---------- */
.wave-bg {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 200px;
  background: linear-gradient(180deg, transparent, rgba(255, 107, 107, 0.08));
  z-index: 1;
  pointer-events: none;
}

.wave {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 200%;
  height: 100px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(184, 58, 45, 0.2),
    transparent,
    rgba(255, 107, 107, 0.24),
    transparent
  );
  animation: wave 16s ease-in-out infinite;
}

@keyframes wave {
  0%,
  100% {
    transform: translateX(-50%) rotate(0deg);
  }
  50% {
    transform: translateX(-50%) rotate(180deg);
  }
}

/* 🌌 Hero limpio */
.hero-admin-clean {
  text-align: center;
  background: transparent;
}

/* ✨ Título neón animado */
.hero-title-glow {
  font-weight: 900;
  font-size: 2.6rem;
  color: #f5e9ff;
  text-shadow: 0 0 12px #d2a8ff, 0 0 25px #b86cff,
    0 0 45px rgba(184, 58, 255, 0.6);
  letter-spacing: 1px;
  animation: glowPulse 3s ease-in-out infinite alternate;
}

@keyframes glowPulse {
  0% {
    text-shadow: 0 0 10px #d2a8ff, 0 0 25px #a200dc,
      0 0 45px rgba(162, 0, 220, 0.4);
  }
  100% {
    text-shadow: 0 0 18px #e3baff, 0 0 35px #d86cff,
      0 0 65px rgba(184, 58, 255, 0.8);
  }
}

/* 💡 Subtítulo */
.hero-subtitle-light {
  color: #f2eaff;
  opacity: 0.9;
  font-weight: 400;
  letter-spacing: 0.5px;
  text-shadow: 0 0 10px rgba(255, 255, 255, 0.2);
  margin-top: 4px;
}

/* 🔹 Sección títulos */
.section-title {
  font-size: 1.4rem;
  font-weight: 700;
  color: #d2a8ff;
  text-shadow: 0 0 8px #b86cff, 0 0 16px #a200dc;
  text-align: left;
  margin-bottom: 12px;
}

/* Cards */
.dashboard-card {
  background: radial-gradient(circle at 10% 0%, #26284e, $bg-card 70%);
  border-radius: 24px;
  box-shadow: 0 0 25px rgba(0, 0, 0, 0.65);
  border: 1px solid rgba(255, 255, 255, 0.14);
  transition: all 0.3s ease;
  cursor: pointer;
  padding: 10px 0;
}
.dashboard-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 0 35px rgba(184, 58, 255, 0.8);
}

/* Iconos con efecto neón */
.icon-glow {
  text-shadow: 0 0 12px rgba(255, 255, 255, 0.6);
  transition: all 0.3s ease;
}
.dashboard-card:hover .icon-glow {
  transform: scale(1.1);
  text-shadow: 0 0 25px rgba(255, 255, 255, 0.9);
}

/* Texto */
.text-h6 {
  text-shadow: 0 0 6px rgba(255, 255, 255, 0.4);
}

/* Responsive */
@media (max-width: 768px) {
  .section-title {
    text-align: center;
  }
}
</style>

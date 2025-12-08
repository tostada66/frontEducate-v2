<!-- src/pages/PortadaPage.vue -->
<template>
  <q-page
    class="portada-page text-white flex flex-center column relative-position"
  >
    <!-- 🔹 Fondo dinámico -->
    <div class="animated-bg"></div>

    <!-- 🔹 Toolbar (mismo color sólido del fondo) -->
    <q-header class="bg-fondo text-white q-pa-sm q-pa-md-lg shadow-2">
      <q-toolbar class="justify-between portada-toolbar">
        <!-- Logo -->
        <div
          class="logo text-h6 text-bold cursor-pointer"
          @click="$router.push({ name: 'portada' })"
        >
          EduPlatform
        </div>

        <!-- Menú superior -->
        <div class="menu-top row items-center q-gutter-sm q-gutter-md-lg">
          <q-btn
            flat
            label="Ver Cursos"
            to="/catalogo/cursos"
            class="text-white menu-btn"
          />
          <q-btn
            flat
            label="Planes"
            to="/suscripciones"
            class="text-white menu-btn"
          />
          <q-btn
            color="positive"
            label="Acceder"
            to="/login"
            rounded
            unelevated
            class="menu-btn acceso-btn"
          />
        </div>
      </q-toolbar>
    </q-header>

    <!-- 🔹 Contenido central -->
    <div class="column items-center text-center contenido">
      <div class="hero-title text-h3 text-bold">
        La plataforma de aprendizaje
      </div>
      <div class="hero-subtitle text-h4 text-primary q-mt-sm">
        para estudiantes y profesionales
      </div>

      <div class="hero-text text-subtitle1 text-grey-4 q-mt-md">
        Aprende en línea con nuestros cursos especializados en tecnología,
        ingeniería y más. Accede a contenido exclusivo con una suscripción
        flexible.
      </div>

      <!-- 🔹 Botones principales -->
      <div class="row q-gutter-md q-mt-lg justify-center btn-row">
        <q-btn
          class="btn-sutil rojo btn-main"
          label="Ver Cursos"
          size="lg"
          to="/catalogo/cursos"
          rounded
        />
        <q-btn
          class="btn-sutil rosado btn-main"
          label="Ver Planes"
          size="lg"
          to="/suscripciones"
          rounded
        />
        <q-btn
          class="btn-sutil amarillo btn-main"
          label="Acceder"
          size="lg"
          to="/login"
          rounded
        />
      </div>
    </div>
  </q-page>
</template>

<script setup>
// Nada funcional que cambiar 🙂
</script>

<style scoped>
/* 🔹 Fondo con animación elegante y suave */
.portada-page {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  background: radial-gradient(circle at 25% 25%, #0a0f1d, #030712 80%);
  padding-top: 64px; /* espacio por el header fijo en pantallas pequeñas */
}

/* 🔹 Color sólido del fondo (para la barra superior) */
.bg-fondo {
  background-color: #0a0f1d !important;
}

/* 🔹 Capa de fondo animado */
.animated-bg {
  position: absolute;
  inset: 0;
  background: radial-gradient(
      circle at 30% 30%,
      rgba(0, 120, 255, 0.18),
      transparent 50%
    ),
    radial-gradient(circle at 70% 60%, rgba(255, 0, 120, 0.12), transparent 60%),
    radial-gradient(circle at 50% 80%, rgba(0, 255, 200, 0.1), transparent 50%);
  background-blend-mode: screen;
  filter: blur(80px);
  animation: move-bg 25s ease-in-out infinite alternate;
  z-index: 0;
}

@keyframes move-bg {
  0% {
    transform: scale(1) translate(0, 0);
    opacity: 0.8;
  }
  50% {
    transform: scale(1.05) translate(-2%, -2%);
    opacity: 1;
  }
  100% {
    transform: scale(1) translate(2%, 2%);
    opacity: 0.8;
  }
}

/* 🔹 Contenido principal */
.contenido {
  z-index: 1;
  position: relative;
  max-width: 900px;
  margin: 4rem auto 2rem;
  padding: 0 1.5rem;
}

/* Texto grande */
.hero-title {
  text-shadow: 0 0 10px rgba(255, 255, 255, 0.1);
}

.hero-subtitle {
  text-shadow: 0 0 10px rgba(255, 255, 255, 0.1);
}

/* Texto de descripción */
.hero-text {
  max-width: 600px;
}

/* 🔹 Toolbar: ahora ocupa todo el ancho, pegado a las esquinas */
.portada-toolbar {
  width: 100%;
  margin: 0;
  padding: 0 24px; /* separa un poco de los bordes */
}

.logo {
  white-space: nowrap;
}

/* 🔹 Estilo limpio y plano de los botones */
.btn-sutil {
  font-weight: 600;
  border: 1px solid transparent;
  transition: all 0.3s ease;
  box-shadow: none;
  color: white;
}

/* 🔸 VER CURSOS */
.btn-sutil.rojo {
  background: #b83a2d;
}
.btn-sutil.rojo:hover {
  background: #a13225;
  box-shadow: 0 0 15px rgba(184, 58, 45, 0.4);
}

/* 🔸 VER PLANES */
.btn-sutil.rosado {
  background: #ff4d6d;
}
.btn-sutil.rosado:hover {
  background: #e63f5d;
  box-shadow: 0 0 15px rgba(255, 77, 109, 0.4);
}

/* 🔸 ACCEDER */
.btn-sutil.amarillo {
  background: #4caf50;
  color: #ffffff;
}
.btn-sutil.amarillo:hover {
  background: #55c459;
  box-shadow: 0 0 15px rgba(243, 156, 18, 0.4);
}

/* Botones principales: tamaño y alineación */
.btn-row {
  max-width: 700px;
}

.btn-main {
  min-width: 180px;
}

/* 🔹 Suavizado del texto */
.text-h3,
.text-h4 {
  text-shadow: 0 0 10px rgba(255, 255, 255, 0.1);
}

/* ─────────────────────────────
   📱 RESPONSIVE
   ───────────────────────────── */

/* Tablets */
@media (max-width: 1024px) {
  .hero-title {
    font-size: 2.2rem;
  }

  .hero-subtitle {
    font-size: 1.6rem;
  }

  .portada-page {
    padding-top: 56px;
  }
}

/* Celulares (≤ 768px) */
@media (max-width: 768px) {
  .portada-toolbar {
    flex-wrap: wrap;
    row-gap: 0.5rem;
    padding: 0 12px;
  }

  .logo {
    font-size: 1.1rem;
  }

  .menu-top {
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  .menu-btn {
    padding: 0 6px;
    min-width: auto;
    font-size: 0.78rem;
  }

  .acceso-btn {
    padding: 4px 10px;
  }

  .contenido {
    margin-top: 3.5rem;
    padding: 0 1rem;
  }

  .hero-title {
    font-size: 1.9rem;
    line-height: 1.2;
  }

  .hero-subtitle {
    font-size: 1.35rem;
  }

  .hero-text {
    font-size: 0.95rem;
  }

  .btn-row {
    flex-direction: column;
    width: 100%;
    max-width: 320px;
  }

  .btn-main {
    width: 100%;
    justify-content: center;
  }
}

/* Celulares muy pequeños (≤ 480px) */
@media (max-width: 480px) {
  .hero-title {
    font-size: 1.7rem;
  }

  .hero-subtitle {
    font-size: 1.2rem;
  }

  .hero-text {
    font-size: 0.9rem;
  }

  .portada-page {
    padding-top: 52px;
  }
}
</style>

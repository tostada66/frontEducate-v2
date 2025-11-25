<template>
  <q-page class="intereses-page flex flex-center q-pa-lg">
    <div class="animated-bg"></div>

    <q-card class="intereses-card q-pa-xl shadow-10">
      <!-- 🟣 Título -->
      <q-card-section class="text-center q-mb-lg">
        <div class="text-h4 text-bold titulo-luminoso">
          Personalicemos tu experiencia
        </div>
        <div class="text-subtitle2 text-grey-4">
          Cuéntanos qué te interesa para recomendarte el mejor contenido ✨
        </div>
      </q-card-section>

      <!-- 🧩 Opciones compactas (2 filas x 3 columnas) -->
      <q-card-section class="row q-col-gutter-lg justify-center">
        <div
          v-for="cat in categorias"
          :key="cat.idcategoria"
          class="col-6 col-sm-4 col-md-4"
        >
          <q-card
            class="categoria-card cursor-pointer text-center q-pa-md"
            :class="{ seleccionada: selected.includes(cat.idcategoria) }"
            @click="toggleCategoria(cat.idcategoria)"
          >
            <q-card-section>
              <div class="text-h6 text-bold q-mb-xs">{{ cat.nombre }}</div>
              <div class="text-caption text-grey-3">
                {{ cat.descripcion }}
              </div>
            </q-card-section>
          </q-card>
        </div>
      </q-card-section>

      <!-- 🧭 Botones -->
      <q-card-actions align="between" class="q-mt-lg">
        <q-btn
          flat
          label="Omitir por ahora"
          color="negative"
          class="text-bold boton-omitir"
          @click="irAlProfile"
        />
        <q-btn
          unelevated
          glossy
          label="Continuar"
          class="boton-continuar"
          :disable="selected.length === 0 || loading"
          :loading="loading"
          @click="guardarIntereses"
        />
      </q-card-actions>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { api } from "boot/axios";

const router = useRouter();
const route = useRoute();

const categorias = ref([]);
const selected = ref([]);
const loading = ref(false);

const idusuario = route.query.idusuario;

onMounted(async () => {
  try {
    const { data } = await api.get("/categorias");
    categorias.value = data;
  } catch (e) {
    console.error("❌ Error cargando categorías:", e.response?.data || e);
  }
});

function toggleCategoria(id) {
  selected.value = selected.value.includes(id)
    ? selected.value.filter((x) => x !== id)
    : [...selected.value, id];
}

async function guardarIntereses() {
  if (!idusuario || selected.value.length === 0) return;
  loading.value = true;
  try {
    const categoriasUnicas = [...new Set(selected.value)];
    await api.post("/register/estudiante/intereses", {
      idusuario,
      categorias: categoriasUnicas,
    });
    router.replace({ name: "profile", query: { idusuario } });
  } catch (e) {
    console.error("❌ Error guardando intereses:", e.response?.data || e);
  } finally {
    loading.value = false;
  }
}

function irAlProfile() {
  router.replace({ name: "profile", query: { idusuario } });
}
</script>

<style scoped>
/* 🌌 Fondo general con la misma paleta que las otras pantallas */
.intereses-page {
  background: radial-gradient(circle at 20% 20%, #19193b, #111836 80%);
  min-height: 100vh;
  color: white;
  font-family: "Poppins", sans-serif;
  position: relative;
  overflow: hidden;
}

/* 🔴🟦 Óvalos de luz que se mueven por más zonas y un poco más rápido */
.animated-bg::before,
.animated-bg::after {
  content: "";
  position: absolute;
  width: 640px;
  height: 360px;
  border-radius: 50%;
  filter: blur(120px);
  opacity: 0.55;
  animation: floatOvals 9s ease-in-out infinite alternate;
}

.animated-bg::before {
  top: -10%;
  left: -20%;
  background: radial-gradient(
    circle,
    rgba(255, 107, 107, 0.95),
    transparent 70%
  );
}

.animated-bg::after {
  bottom: -15%;
  right: -25%;
  background: radial-gradient(
    circle,
    rgba(120, 170, 255, 0.95),
    transparent 70%
  );
}

/* Más recorrido, cambia arriba/abajo y lados */
@keyframes floatOvals {
  0% {
    transform: translate(0, 0) scale(1);
  }
  25% {
    transform: translate(80px, -60px) scale(1.05);
  }
  50% {
    transform: translate(-60px, -100px) scale(1.08);
  }
  75% {
    transform: translate(100px, 40px) scale(1.03);
  }
  100% {
    transform: translate(-80px, 90px) scale(1);
  }
}

/* 💫 Card principal con borde azul brillante suave */
.intereses-card {
  background: rgba(25, 25, 59, 0.85);
  border-radius: 22px;
  backdrop-filter: blur(18px);
  border: 1px solid rgba(120, 170, 255, 0.8);
  box-shadow: 0 0 12px rgba(120, 170, 255, 0.5), 0 20px 40px rgba(0, 0, 0, 0.55);
}

/* ✨ Título con colores de la app */
.titulo-luminoso {
  background: linear-gradient(90deg, #ecf0f1, #ff6b6b, #b83a2d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 18px rgba(255, 107, 107, 0.5);
}

/* 🧩 Tarjetas de categoría */
.categoria-card {
  background: rgba(255, 255, 255, 0.04);
  border-radius: 16px;
  transition: all 0.25s ease-in-out;
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #fff;
  min-height: 120px;
}
.categoria-card:hover {
  box-shadow: 0 0 18px rgba(120, 170, 255, 0.7);
  border-color: rgba(120, 170, 255, 0.9);
  transform: translateY(-3px);
}
.categoria-card.seleccionada {
  background: linear-gradient(145deg, #b83a2d, #ff6b6b);
  box-shadow: 0 0 22px rgba(120, 170, 255, 0.8), 0 12px 30px rgba(0, 0, 0, 0.6);
  border-color: rgba(120, 170, 255, 1);
}

/* 🧭 Botones */
.boton-omitir {
  font-size: 15px;
  text-transform: uppercase;
}

/* 🔶 Botón Continuar naranja como los otros */
.boton-continuar {
  font-size: 15px;
  text-transform: uppercase;
  font-weight: 700;
  border-radius: 12px;
  padding: 10px 26px;
  background: linear-gradient(135deg, #ffb347, #ff8c1a);
  box-shadow: 0 4px 18px rgba(255, 140, 26, 0.6);
  color: white;
}
.boton-continuar:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(255, 140, 26, 0.9);
}
.boton-continuar:disabled {
  opacity: 0.6;
  box-shadow: none;
}

/* Responsivo */
@media (max-width: 768px) {
  .intereses-card {
    padding: 1.5rem !important;
  }
}
</style>

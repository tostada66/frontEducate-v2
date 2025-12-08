<template>
  <q-page class="clase-form-page q-pa-md">
    <div class="clase-form-container">
      <q-card class="clase-form-card">
        <!-- Header -->
        <q-card-section class="clase-form-header">
          <div class="clase-form-title">
            {{ isEdit ? "Editar Clase" : "Nueva Clase" }}
          </div>
          <div class="clase-form-subtitle">
            Completa la información de la clase
          </div>
        </q-card-section>

        <q-separator dark />

        <!-- Formulario -->
        <q-card-section>
          <q-form @submit.prevent="saveClase" class="q-gutter-md">
            <!-- Título -->
            <q-input
              v-model="form.titulo"
              label="Título de la clase"
              outlined
              dense
              required
              class="clase-input"
            />

            <!-- Descripción -->
            <q-input
              v-model="form.descripcion"
              label="Descripción"
              type="textarea"
              outlined
              dense
              autogrow
              class="clase-input"
            />

            <!-- Botones -->
            <div class="clase-botones row justify-end q-gutter-sm q-mt-md">
              <q-btn
                label="Cancelar"
                flat
                color="secondary"
                class="btn-cancelar"
                @click="$router.back()"
              />
              <q-btn
                label="Guardar"
                type="submit"
                color="primary"
                class="btn-guardar"
                :loading="loading"
              />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { api } from "boot/axios";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();

const isEdit = !!route.params.idclase;
const loading = ref(false);

const form = ref({
  titulo: "",
  descripcion: "",
});

// 📂 Cargar clase si es edición
async function loadClase() {
  try {
    const idcurso = route.params.idcurso;
    const idunidad = route.params.idunidad;

    const { data } = await api.get(
      `/cursos/${idcurso}/unidades/${idunidad}/clases/${route.params.idclase}`
    );

    form.value = {
      titulo: data.titulo,
      descripcion: data.descripcion,
    };
  } catch (err) {
    console.error("❌ Error cargando clase:", err.response?.data || err);
  }
}

// 💾 Guardar clase
async function saveClase() {
  loading.value = true;
  try {
    const idcurso = route.params.idcurso;
    const idunidad = route.params.idunidad;

    const payload = {
      titulo: form.value.titulo,
      descripcion: form.value.descripcion,
    };

    if (isEdit) {
      await api.patch(
        `/cursos/${idcurso}/unidades/${idunidad}/clases/${route.params.idclase}`,
        payload
      );
    } else {
      await api.post(`/cursos/${idcurso}/unidades/${idunidad}/clases`, payload);
    }

    router.push({
      name: "clases-list",
      params: { idcurso, idunidad },
    });
  } catch (err) {
    console.error("❌ Error guardando clase:", err.response?.data || err);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  if (isEdit) loadClase();
});
</script>

<style scoped>
/* 🌌 Fondo dinámico para el formulario de clase */
.clase-form-page {
  min-height: 100vh;
  background-color: #050814;
  background-image: radial-gradient(circle at 15% 0%, #262a58 0, #050814 55%);
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
}

/* orbes suaves */
.clase-form-page::before,
.clase-form-page::after {
  content: "";
  position: fixed;
  width: 380px;
  height: 380px;
  border-radius: 50%;
  filter: blur(18px);
  opacity: 0.45;
  pointer-events: none;
  mix-blend-mode: screen;
  z-index: 0;
}

.clase-form-page::before {
  top: -110px;
  right: -140px;
  background: radial-gradient(circle, rgba(255, 177, 109, 0.9), transparent);
  animation: claseOrbA 24s ease-in-out infinite alternate;
}

.clase-form-page::after {
  bottom: -130px;
  left: -150px;
  background: radial-gradient(circle, rgba(111, 177, 255, 0.9), transparent);
  animation: claseOrbB 30s ease-in-out infinite alternate;
}

/* líneas diagonales suaves */
.clase-form-container::before {
  content: "";
  position: fixed;
  inset: -35%;
  background-image: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.035) 1px,
      transparent 1px
    ),
    linear-gradient(315deg, rgba(255, 112, 112, 0.04) 1px, transparent 1px);
  background-size: 46px 46px;
  opacity: 0.6;
  pointer-events: none;
  z-index: 0;
  animation: claseGridFloat 42s linear infinite;
}

/* contenedor principal */
.clase-form-container {
  position: relative;
  z-index: 2;
  max-width: 720px;
  width: 100%;
  margin: 0 auto;
  padding: 0.5rem;
}

/* card vidrio */
.clase-form-card {
  max-width: 600px;
  width: 100%;
  margin: 0 auto;
  background: rgba(10, 15, 45, 0.96);
  backdrop-filter: blur(20px);
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 26px 52px rgba(0, 0, 0, 0.75);
}

/* header */
.clase-form-header {
  text-align: left;
}

.clase-form-title {
  font-size: 1.7rem;
  font-weight: 700;
  background: linear-gradient(135deg, #ecf0f1, #ffb347, #ff6b6b, #b83a2d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 18px rgba(0, 0, 0, 0.7);
  margin-bottom: 0.15rem;
}

.clase-form-subtitle {
  font-size: 0.95rem;
  color: #b0bec5;
}

/* inputs */
.clase-input :deep(.q-field__control) {
  background: rgba(8, 12, 36, 0.98);
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(10px);
}

.clase-input :deep(.q-field__native),
.clase-input :deep(textarea) {
  color: #eceff1;
}

.clase-input :deep(.q-field__label) {
  color: #b0bec5;
}

.clase-input :deep(.q-icon) {
  color: #ffb347;
}

.clase-input :deep(.q-field--focused .q-field__control) {
  border-color: #ff6b6b;
  box-shadow: 0 0 0 2px rgba(255, 107, 107, 0.22);
}

/* botones */
.clase-botones {
  margin-top: 1rem;
}

.btn-cancelar,
.btn-guardar {
  border-radius: 999px;
  text-transform: none;
  font-weight: 600;
  padding: 0.55rem 1.6rem;
}

.btn-cancelar {
  background: rgba(255, 255, 255, 0.05);
}

.btn-guardar {
  box-shadow: 0 10px 26px rgba(184, 58, 45, 0.55);
}

/* animaciones fondo */
@keyframes claseOrbA {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(-35px, 25px, 0) scale(1.06);
  }
  100% {
    transform: translate3d(20px, -35px, 0) scale(1.02);
  }
}

@keyframes claseOrbB {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(40px, -20px, 0) scale(1.08);
  }
  100% {
    transform: translate3d(-25px, 35px, 0) scale(1.03);
  }
}

@keyframes claseGridFloat {
  0% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(-50px, 35px, 0);
  }
  100% {
    transform: translate3d(35px, -40px, 0);
  }
}

/* responsive */
@media (max-width: 768px) {
  .clase-form-card {
    border-radius: 18px;
  }

  .clase-form-title {
    font-size: 1.45rem;
  }
}
</style>

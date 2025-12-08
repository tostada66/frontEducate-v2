<template>
  <q-page class="unidad-form-page q-pa-md">
    <div class="unidad-form-container">
      <q-card class="unidad-form-card">
        <!-- Header -->
        <q-card-section class="unidad-form-header">
          <div class="unidad-form-title">
            {{ isEdit ? "Editar Unidad" : "Nueva Unidad" }}
          </div>
          <div class="unidad-form-subtitle">
            Completa la información de la unidad
          </div>
        </q-card-section>

        <q-separator dark />

        <!-- Formulario -->
        <q-card-section>
          <q-form @submit.prevent="saveUnidad" class="q-gutter-md">
            <!-- Título -->
            <q-input
              v-model="form.titulo"
              label="Título de la unidad"
              outlined
              dense
              required
              class="unidad-input"
            />

            <!-- Descripción -->
            <q-input
              v-model="form.descripcion"
              label="Descripción"
              type="textarea"
              outlined
              dense
              autogrow
              class="unidad-input"
            />

            <!-- Objetivos -->
            <q-input
              v-model="form.objetivos"
              label="Objetivos"
              type="textarea"
              outlined
              dense
              autogrow
              class="unidad-input"
            />

            <!-- Imagen -->
            <div class="unidad-imagen-wrapper">
              <div class="unidad-imagen-label">Imagen de la unidad</div>
              <input
                ref="fileInput"
                type="file"
                accept="image/*"
                class="file-input-hidden"
                @change="onFileChange"
              />

              <q-btn
                label="Seleccionar imagen"
                color="primary"
                @click="$refs.fileInput.click()"
                flat
                icon="image"
                class="btn-imagen"
              />

              <q-img
                v-if="previewUrl"
                :src="previewUrl"
                class="unidad-imagen-preview"
                contain
              />
            </div>

            <!-- Botones -->
            <div class="unidad-botones row justify-end q-gutter-sm q-mt-md">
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

const isEdit = !!route.params.idunidad;
const loading = ref(false);
const idcurso = route.params.idcurso;

// Datos del formulario (sin estado)
const form = ref({
  titulo: "",
  descripcion: "",
  objetivos: "",
});

const imagenFile = ref(null);
const previewUrl = ref(null);

// Manejo de imagen
function onFileChange(e) {
  const file = e.target.files[0];
  if (file) {
    imagenFile.value = file;
    previewUrl.value = URL.createObjectURL(file);
  }
}

// 📂 Cargar unidad si es edición
async function loadUnidad() {
  try {
    const { data } = await api.get(
      `/cursos/${idcurso}/unidades/${route.params.idunidad}`
    );
    form.value = {
      titulo: data.titulo,
      descripcion: data.descripcion,
      objetivos: data.objetivos,
    };

    if (data.imagen_url) {
      previewUrl.value = data.imagen_url;
    }
  } catch (err) {
    console.error("❌ Error cargando unidad:", err.response?.data || err);
  }
}

// 📂 Guardar unidad
async function saveUnidad() {
  loading.value = true;
  try {
    const fd = new FormData();
    fd.append("titulo", form.value.titulo);
    fd.append("descripcion", form.value.descripcion);
    fd.append("objetivos", form.value.objetivos);
    if (imagenFile.value) fd.append("imagen", imagenFile.value);

    if (isEdit) {
      await api.post(
        `/cursos/${idcurso}/unidades/${route.params.idunidad}?_method=PATCH`,
        fd,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      router.push({ name: "unidades-list", params: { idcurso } });
    } else {
      const { data } = await api.post(`/cursos/${idcurso}/unidades`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const newIdUnidad = data.idunidad;

      if (newIdUnidad) {
        router.push({
          name: "clases-create",
          params: { idcurso, idunidad: newIdUnidad },
        });
      } else {
        router.push({ name: "unidades-list", params: { idcurso } });
      }
    }
  } catch (err) {
    console.error("❌ Error guardando unidad:", err.response?.data || err);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  if (isEdit) loadUnidad();
});
</script>

<style scoped>
/* 🌌 Fondo dinámico para el formulario de unidad */
.unidad-form-page {
  min-height: 100vh;
  background-color: #050814;
  background-image: radial-gradient(circle at 20% 0%, #252b5a 0, #050814 55%);
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
}

/* halos */
.unidad-form-page::before,
.unidad-form-page::after {
  content: "";
  position: fixed;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  filter: blur(16px);
  opacity: 0.4;
  pointer-events: none;
  mix-blend-mode: screen;
  z-index: 0;
}

.unidad-form-page::before {
  top: -120px;
  left: -140px;
  background: radial-gradient(circle, rgba(255, 107, 107, 0.85), transparent);
  animation: unidadGlowA 26s ease-in-out infinite alternate;
}

.unidad-form-page::after {
  bottom: -140px;
  right: -150px;
  background: radial-gradient(circle, rgba(76, 175, 250, 0.9), transparent);
  animation: unidadGlowB 30s ease-in-out infinite alternate;
}

/* malla suave */
.unidad-form-container::before {
  content: "";
  position: fixed;
  inset: -40%;
  background-image: linear-gradient(
      120deg,
      rgba(255, 255, 255, 0.03) 1px,
      transparent 1px
    ),
    linear-gradient(300deg, rgba(255, 180, 120, 0.03) 1px, transparent 1px);
  background-size: 52px 52px;
  opacity: 0.5;
  pointer-events: none;
  z-index: 0;
  animation: unidadGridDrift 40s linear infinite;
}

/* contenedor principal */
.unidad-form-container {
  position: relative;
  z-index: 2;
  max-width: 720px;
  width: 100%;
  margin: 0 auto;
  padding: 0.5rem;
}

/* card vidrio */
.unidad-form-card {
  background: rgba(10, 15, 45, 0.95);
  backdrop-filter: blur(18px);
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 28px 58px rgba(0, 0, 0, 0.7);
}

/* header */
.unidad-form-header {
  text-align: left;
}

.unidad-form-title {
  font-size: 1.7rem;
  font-weight: 700;
  background: linear-gradient(135deg, #ecf0f1, #ffb347, #ff6b6b, #b83a2d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 18px rgba(0, 0, 0, 0.7);
  margin-bottom: 0.15rem;
}

.unidad-form-subtitle {
  font-size: 0.95rem;
  color: #b0bec5;
}

/* inputs */
.unidad-input :deep(.q-field__control) {
  background: rgba(8, 12, 36, 0.98);
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(10px);
}

.unidad-input :deep(.q-field__native),
.unidad-input :deep(textarea) {
  color: #eceff1;
}

.unidad-input :deep(.q-field__label) {
  color: #b0bec5;
}

.unidad-input :deep(.q-icon) {
  color: #ffb347;
}

.unidad-input :deep(.q-field--focused .q-field__control) {
  border-color: #ff6b6b;
  box-shadow: 0 0 0 2px rgba(255, 107, 107, 0.25);
}

/* imagen */
.unidad-imagen-wrapper {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.unidad-imagen-label {
  font-size: 0.9rem;
  color: #cfd8dc;
  font-weight: 500;
}

.file-input-hidden {
  display: none;
}

.btn-imagen {
  align-self: flex-start;
  border-radius: 999px;
  text-transform: none;
  font-weight: 500;
}

.btn-imagen :deep(.q-icon) {
  margin-right: 4px;
}

.unidad-imagen-preview {
  height: 200px;
  border-radius: 14px;
  margin-top: 8px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.15);
}

/* botones */
.unidad-botones {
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
  background: rgba(255, 255, 255, 0.04);
}

.btn-guardar {
  box-shadow: 0 10px 26px rgba(184, 58, 45, 0.55);
}

/* popup genérico (por si luego agregas selects) */
.select-popup {
  max-height: 250px;
  overflow-y: auto;
}

/* animaciones fondo */
@keyframes unidadGlowA {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(40px, 30px, 0) scale(1.06);
  }
  100% {
    transform: translate3d(-25px, 45px, 0) scale(1.02);
  }
}

@keyframes unidadGlowB {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(-45px, -25px, 0) scale(1.08);
  }
  100% {
    transform: translate3d(30px, -40px, 0) scale(1.03);
  }
}

@keyframes unidadGridDrift {
  0% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(-60px, 30px, 0);
  }
  100% {
    transform: translate3d(40px, -50px, 0);
  }
}

/* responsive */
@media (max-width: 768px) {
  .unidad-form-card {
    border-radius: 18px;
  }

  .unidad-form-title {
    font-size: 1.45rem;
  }
}
</style>

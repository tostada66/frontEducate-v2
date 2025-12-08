<template>
  <q-page class="curso-form-page q-pa-md">
    <div class="curso-form-container">
      <q-card class="curso-form-card">
        <!-- Header -->
        <q-card-section class="curso-form-header">
          <div class="curso-form-title">
            {{ isEdit ? "Editar Curso" : "Nuevo Curso" }}
          </div>
          <div class="curso-form-subtitle">
            Completa la información del curso
          </div>
        </q-card-section>

        <q-separator dark />

        <!-- Formulario -->
        <q-card-section>
          <q-form @submit.prevent="saveCurso" class="q-gutter-md">
            <!-- Nombre -->
            <q-input
              v-model="form.nombre"
              label="Título del curso"
              outlined
              dense
              required
              class="curso-input"
            />

            <!-- Nivel -->
            <q-select
              v-model="form.nivel"
              :options="['Básico', 'Intermedio', 'Avanzado']"
              label="Nivel"
              outlined
              dense
              behavior="menu"
              popup-content-class="select-popup"
              class="curso-input"
            />

            <!-- Categoría -->
            <q-select
              v-model="form.idcategoria"
              :options="categoriasOptions"
              option-label="nombre"
              option-value="idcategoria"
              emit-value
              map-options
              label="Categoría"
              outlined
              dense
              :loading="loadingCategorias"
              behavior="menu"
              popup-content-class="select-popup"
              class="curso-input"
            />

            <!-- Imagen -->
            <div class="curso-imagen-wrapper">
              <div class="curso-imagen-label">Imagen del curso</div>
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
                class="curso-imagen-preview"
                contain
              />
            </div>

            <!-- Descripción -->
            <q-input
              v-model="form.descripcion"
              label="Descripción"
              type="textarea"
              outlined
              dense
              autogrow
              class="curso-input"
            />

            <!-- Botones -->
            <div class="curso-botones row justify-end q-gutter-sm q-mt-md">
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

const isEdit = !!route.params.idcurso;
const loading = ref(false);

// Datos del formulario (sin estado)
const form = ref({
  nombre: "",
  descripcion: "",
  nivel: "",
  idcategoria: null,
});

// Imagen
const imagenFile = ref(null);
const previewUrl = ref(null);

// Categorías
const categoriasOptions = ref([]);
const loadingCategorias = ref(false);

async function loadCategorias() {
  loadingCategorias.value = true;
  try {
    const { data } = await api.get("/categorias");
    categoriasOptions.value = data;
  } catch (err) {
    console.error("❌ Error cargando categorías:", err.response?.data || err);
  } finally {
    loadingCategorias.value = false;
  }
}

// Manejo de imagen
function onFileChange(e) {
  const file = e.target.files[0];
  if (file) {
    imagenFile.value = file;
    previewUrl.value = URL.createObjectURL(file);
  }
}

// Cargar curso (si es edición)
async function loadCurso() {
  try {
    const { data } = await api.get(`/cursos/${route.params.idcurso}`);
    form.value = {
      nombre: data.nombre,
      descripcion: data.descripcion,
      nivel: data.nivel,
      idcategoria: data.idcategoria,
    };
    if (data.imagen_url) {
      previewUrl.value = data.imagen_url;
    }
  } catch (err) {
    console.error("❌ Error cargando curso:", err.response?.data || err);
  }
}

// Guardar curso
async function saveCurso() {
  loading.value = true;
  try {
    const fd = new FormData();
    fd.append("nombre", form.value.nombre);
    fd.append("descripcion", form.value.descripcion);
    fd.append("nivel", form.value.nivel);
    fd.append("idcategoria", form.value.idcategoria);
    if (imagenFile.value) fd.append("imagen", imagenFile.value);

    if (isEdit) {
      await api.post(`/cursos/${route.params.idcurso}?_method=PATCH`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      router.push({ name: "cursos-list" });
    } else {
      const { data } = await api.post("/cursos", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const newId = data.curso?.idcurso;
      if (newId) {
        router.push({ name: "unidad-create", params: { idcurso: newId } });
      } else {
        router.push({ name: "cursos-list" });
      }
    }
  } catch (err) {
    console.error("❌ Error guardando curso:", err.response?.data || err);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadCategorias();
  if (isEdit) loadCurso();
});
</script>

<style scoped>
/* 🌌 Fondo dinámico para el formulario de curso */
.curso-form-page {
  min-height: 100vh;
  background-color: #050814;
  background-image: radial-gradient(circle at 20% 0%, #252b5a 0, #050814 55%);
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
}

/* halos */
.curso-form-page::before,
.curso-form-page::after {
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

.curso-form-page::before {
  top: -120px;
  left: -140px;
  background: radial-gradient(circle, rgba(255, 107, 107, 0.85), transparent);
  animation: cursoGlowA 26s ease-in-out infinite alternate;
}

.curso-form-page::after {
  bottom: -140px;
  right: -150px;
  background: radial-gradient(circle, rgba(76, 175, 250, 0.9), transparent);
  animation: cursoGlowB 30s ease-in-out infinite alternate;
}

/* malla suave */
.curso-form-container::before {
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
  animation: cursoGridDrift 40s linear infinite;
}

/* contenedor principal */
.curso-form-container {
  position: relative;
  z-index: 2;
  max-width: 720px;
  width: 100%;
  margin: 0 auto;
  padding: 0.5rem;
}

/* card vidrio */
.curso-form-card {
  background: rgba(10, 15, 45, 0.95);
  backdrop-filter: blur(18px);
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 28px 58px rgba(0, 0, 0, 0.7);
}

/* header */
.curso-form-header {
  text-align: left;
}

.curso-form-title {
  font-size: 1.7rem;
  font-weight: 700;
  background: linear-gradient(135deg, #ecf0f1, #ffb347, #ff6b6b, #b83a2d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 18px rgba(0, 0, 0, 0.7);
  margin-bottom: 0.15rem;
}

.curso-form-subtitle {
  font-size: 0.95rem;
  color: #b0bec5;
}

/* inputs */
.curso-input :deep(.q-field__control) {
  background: rgba(8, 12, 36, 0.98);
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(10px);
}

.curso-input :deep(.q-field__native),
.curso-input :deep(textarea) {
  color: #eceff1;
}

.curso-input :deep(.q-field__label) {
  color: #b0bec5;
}

.curso-input :deep(.q-icon) {
  color: #ffb347;
}

.curso-input :deep(.q-field--focused .q-field__control) {
  border-color: #ff6b6b;
  box-shadow: 0 0 0 2px rgba(255, 107, 107, 0.25);
}

/* imagen */
.curso-imagen-wrapper {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.curso-imagen-label {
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

.curso-imagen-preview {
  height: 200px;
  border-radius: 14px;
  margin-top: 8px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.15);
}

/* botones */
.curso-botones {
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

/* popup de select */
.select-popup {
  max-height: 250px;
  overflow-y: auto;
}

/* animaciones fondo */
@keyframes cursoGlowA {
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

@keyframes cursoGlowB {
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

@keyframes cursoGridDrift {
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
  .curso-form-card {
    border-radius: 18px;
  }

  .curso-form-title {
    font-size: 1.45rem;
  }
}
</style>

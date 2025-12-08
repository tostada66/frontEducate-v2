<template>
  <q-page class="contenido-form-page q-pa-md">
    <div class="contenido-form-container">
      <q-card class="contenido-form-card">
        <!-- Encabezado -->
        <q-card-section class="contenido-form-header">
          <div class="contenido-form-title">
            {{ isEdit ? "Editar Contenido" : "Nuevo Contenido" }}
          </div>
          <div class="contenido-form-subtitle">
            Sube el archivo y configura los detalles del contenido
          </div>
        </q-card-section>

        <q-separator dark />

        <!-- Formulario -->
        <q-card-section class="q-gutter-md">
          <!-- Título -->
          <q-input
            v-model="form.titulo"
            label="Título"
            outlined
            dense
            class="contenido-input"
          >
            <template #prepend>
              <q-icon name="title" />
            </template>
          </q-input>

          <!-- Tipo detectado automáticamente -->
          <q-input
            v-model="form.tipo"
            label="Tipo detectado"
            outlined
            dense
            disable
            class="contenido-input"
          >
            <template #prepend>
              <q-icon name="category" />
            </template>
          </q-input>

          <!-- Campo archivo -->
          <q-file
            v-model="archivoFile"
            label="Seleccionar archivo"
            outlined
            dense
            counter
            class="contenido-input"
            accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
            @update:model-value="onFileChange"
          >
            <template #prepend>
              <q-icon name="attach_file" />
            </template>
          </q-file>

          <!-- 📌 Solo si es VIDEO: portada opcional -->
          <q-file
            v-if="form.tipo === 'video'"
            v-model="miniaturaFile"
            label="Subir portada (opcional)"
            outlined
            dense
            counter
            class="contenido-input"
            accept="image/*"
          >
            <template #prepend>
              <q-icon name="image" />
            </template>
          </q-file>

          <!-- 📸 Preview de la portada -->
          <div v-if="miniaturaFile" class="q-mt-md text-center">
            <q-img
              :src="URL.createObjectURL(miniaturaFile)"
              class="miniatura-preview"
              spinner-color="primary"
            />
            <div class="text-caption text-grey q-mt-xs">
              Vista previa de portada
            </div>
          </div>

          <!-- Progreso de subida -->
          <div v-if="uploadProgress > 0" class="q-mt-md">
            <q-linear-progress
              :value="uploadProgress / 100"
              color="primary"
              size="20px"
              rounded
              stripe
              class="shadow-2 contenido-progress"
            />
            <div class="text-caption text-center q-mt-sm text-grey-3">
              Subiendo... {{ uploadProgress }}%
            </div>
          </div>

          <!-- Descripción -->
          <q-input
            v-model="form.descripcion"
            label="Descripción"
            type="textarea"
            outlined
            dense
            autogrow
            class="contenido-input"
          >
            <template #prepend>
              <q-icon name="notes" />
            </template>
          </q-input>
        </q-card-section>

        <!-- Acciones -->
        <q-card-actions align="right" class="contenido-actions">
          <q-btn flat label="Cancelar" class="btn-cancelar" @click="goBack" />
          <q-btn
            color="primary"
            :label="isEdit ? 'Actualizar' : 'Guardar'"
            class="btn-guardar"
            @click="saveContenido"
            :loading="loading"
          />
        </q-card-actions>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { api } from "boot/axios";
import { useRoute, useRouter } from "vue-router";
import { useQuasar } from "quasar";

const $q = useQuasar();
const route = useRoute();
const router = useRouter();

const idcurso = route.params.idcurso;
const idunidad = route.params.idunidad;
const idclase = route.params.idclase;
const idcontenido = route.params.idcontenido || null;

const form = ref({
  titulo: "",
  descripcion: "",
  tipo: "documento", // fallback
  url: "",
});

const archivoFile = ref(null);
const miniaturaFile = ref(null); // portada opcional
const loading = ref(false);
const uploadProgress = ref(0);
const isEdit = computed(() => !!idcontenido);

// 📂 Detectar tipo automáticamente
function onFileChange(file) {
  if (file) {
    form.value.url = file.name;
    const mime = file.type ? file.type.toLowerCase() : "";

    if (mime.startsWith("image/")) {
      form.value.tipo = "imagen";
    } else if (mime.startsWith("video/")) {
      form.value.tipo = "video";
    } else {
      form.value.tipo = "documento";
    }
  } else {
    form.value.tipo = "documento";
  }
}

// 📸 Generar miniatura automática con Canvas
async function captureThumbnail(file) {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.src = URL.createObjectURL(file);
    video.currentTime = 1;

    video.onloadeddata = () => {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth / 2;
      canvas.height = video.videoHeight / 2;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      canvas.toBlob((blob) => {
        const thumbnailFile = new File([blob], "miniatura.jpg", {
          type: "image/jpeg",
        });
        resolve(thumbnailFile);
      }, "image/jpeg");
    };
  });
}

// 📂 Guardar contenido
async function saveContenido() {
  loading.value = true;
  uploadProgress.value = 0;

  try {
    const fd = new FormData();
    fd.append("titulo", form.value.titulo);
    fd.append("descripcion", form.value.descripcion);
    fd.append("tipo", form.value.tipo);

    if (archivoFile.value) {
      fd.append("archivo", archivoFile.value);

      // 📌 Solo si es video: decidir portada
      if (form.value.tipo === "video") {
        if (miniaturaFile.value) {
          fd.append("miniatura", miniaturaFile.value);
        } else {
          const autoThumb = await captureThumbnail(archivoFile.value);
          fd.append("miniatura", autoThumb);
        }
      }
    }

    const url = isEdit.value
      ? `/cursos/${idcurso}/unidades/${idunidad}/clases/${idclase}/contenidos/${idcontenido}?_method=PATCH`
      : `/cursos/${idcurso}/unidades/${idunidad}/clases/${idclase}/contenidos`;

    await api.post(url, fd, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 10 * 60 * 1000,
      onUploadProgress: (e) => {
        if (e.total) {
          uploadProgress.value = Math.round((e.loaded * 100) / e.total);
        }
      },
    });

    $q.notify({
      type: "positive",
      message: isEdit.value
        ? "Contenido actualizado correctamente"
        : "Contenido creado correctamente",
    });

    goBack();
  } catch (err) {
    console.error("❌ ERROR COMPLETO:", err.response?.data || err);
    $q.notify({
      type: "negative",
      message: "Error guardando contenido",
      icon: "report_problem",
      position: "top",
    });
  } finally {
    loading.value = false;
    uploadProgress.value = 0;
  }
}

// 📂 Volver a la lista
function goBack() {
  router.push({
    name: "contenidos-list",
    params: { idcurso, idunidad, idclase },
  });
}

// 📂 Cargar datos si es edición
onMounted(async () => {
  if (isEdit.value) {
    try {
      const { data } = await api.get(
        `/cursos/${idcurso}/unidades/${idunidad}/clases/${idclase}/contenidos/${idcontenido}`
      );
      form.value = {
        titulo: data.titulo,
        descripcion: data.descripcion,
        tipo: data.tipo,
        url: data.url,
      };
    } catch (err) {
      console.error(err);
      $q.notify({ type: "negative", message: "Error cargando contenido" });
    }
  }
});
</script>

<style scoped>
/* 🌌 Fondo dinámico */
.contenido-form-page {
  min-height: 100vh;
  background-color: #050814;
  background-image: radial-gradient(circle at 8% 0%, #19193b 0, #050814 52%),
    radial-gradient(circle at 100% 100%, #250b33 0, transparent 60%);
  background-repeat: no-repeat;
  background-attachment: fixed;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
}

/* orbes / luces suaves */
.contenido-form-page::before,
.contenido-form-page::after {
  content: "";
  position: fixed;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  filter: blur(20px);
  opacity: 0.45;
  pointer-events: none;
  mix-blend-mode: screen;
  z-index: 0;
}

.contenido-form-page::before {
  top: -120px;
  left: -140px;
  background: radial-gradient(circle, rgba(255, 107, 107, 0.95), transparent);
  animation: contenidoOrbA 26s ease-in-out infinite alternate;
}

.contenido-form-page::after {
  bottom: -130px;
  right: -150px;
  background: radial-gradient(circle, rgba(120, 170, 255, 0.9), transparent);
  animation: contenidoOrbB 30s ease-in-out infinite alternate;
}

/* patrón de líneas diagonales suaves */
.contenido-form-container::before {
  content: "";
  position: fixed;
  inset: -40%;
  background-image: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.026) 1px,
      transparent 1px
    ),
    linear-gradient(315deg, rgba(255, 107, 107, 0.045) 1px, transparent 1px);
  background-size: 48px 48px;
  opacity: 0.7;
  pointer-events: none;
  z-index: 0;
  animation: contenidoGridFloat 46s linear infinite;
}

/* contenedor principal */
.contenido-form-container {
  position: relative;
  z-index: 2;
  max-width: 720px;
  width: 100%;
  margin: 0 auto;
  padding: 0.5rem;
}

/* card estilo vidrio */
.contenido-form-card {
  max-width: 600px;
  width: 100%;
  margin: 0 auto;
  background: rgba(10, 15, 45, 0.97);
  backdrop-filter: blur(20px);
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 26px 52px rgba(0, 0, 0, 0.78);
}

/* header */
.contenido-form-header {
  text-align: left;
}

.contenido-form-title {
  font-size: 1.7rem;
  font-weight: 700;
  background: linear-gradient(135deg, #ecf0f1, #ffb347, #ff6b6b, #b83a2d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 18px rgba(0, 0, 0, 0.7);
  margin-bottom: 0.15rem;
}

.contenido-form-subtitle {
  font-size: 0.95rem;
  color: #b0bec5;
}

/* inputs y archivos */
.contenido-input :deep(.q-field__control) {
  background: rgba(8, 12, 36, 0.98);
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(10px);
}

.contenido-input :deep(.q-field__native),
.contenido-input :deep(textarea) {
  color: #eceff1;
}

.contenido-input :deep(.q-field__label) {
  color: #b0bec5;
}

.contenido-input :deep(.q-icon) {
  color: #ffb347;
}

.contenido-input :deep(.q-field--focused .q-field__control) {
  border-color: #ff6b6b;
  box-shadow: 0 0 0 2px rgba(255, 107, 107, 0.22);
}

/* preview miniatura */
.miniatura-preview {
  max-width: 220px;
  max-height: 130px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.16);
}

/* progreso */
.contenido-progress {
  border-radius: 999px;
  overflow: hidden;
}

/* acciones */
.contenido-actions {
  padding: 1rem 1.5rem 1.3rem;
}

.btn-cancelar,
.btn-guardar {
  border-radius: 999px;
  text-transform: none;
  font-weight: 600;
  padding: 0.55rem 1.7rem;
}

.btn-cancelar {
  background: rgba(255, 255, 255, 0.05);
  color: #eceff1;
}

.btn-guardar {
  box-shadow: 0 10px 26px rgba(184, 58, 45, 0.55);
}

/* animaciones fondo */
@keyframes contenidoOrbA {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(40px, 30px, 0) scale(1.06);
  }
  100% {
    transform: translate3d(-25px, -35px, 0) scale(1.02);
  }
}

@keyframes contenidoOrbB {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(-35px, -15px, 0) scale(1.08);
  }
  100% {
    transform: translate3d(30px, 40px, 0) scale(1.03);
  }
}

@keyframes contenidoGridFloat {
  0% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(-55px, 40px, 0);
  }
  100% {
    transform: translate3d(35px, -45px, 0);
  }
}

/* responsive */
@media (max-width: 768px) {
  .contenido-form-card {
    border-radius: 18px;
  }

  .contenido-form-title {
    font-size: 1.45rem;
  }
}
</style>

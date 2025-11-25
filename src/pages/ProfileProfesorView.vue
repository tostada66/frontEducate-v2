<template>
  <q-page class="perfil-profesor-page flex flex-center q-pa-lg">
    <q-card class="perfil-card-profesor shadow-10 q-pa-lg">
      <!-- 🌈 ENCABEZADO -->
      <q-card-section class="text-center encabezado-profesor q-mb-md">
        <div
          class="text-h4 text-bold encabezado-titulo flex flex-center items-center justify-center"
        >
          <q-icon name="school" class="q-mr-sm" size="36px" />
          {{
            modoAprobacion
              ? "Revisión del Profesor"
              : modoSoloVista
              ? "Perfil del Profesor"
              : "Mi Perfil - Profesor"
          }}
        </div>

        <div class="text-subtitle2 text-white">
          {{
            modoAprobacion
              ? "Aprueba o rechaza la solicitud del profesor"
              : modoSoloVista
              ? "Visualiza la información general del profesor"
              : "Información general y configuración de tu cuenta docente"
          }}
        </div>

        <q-badge
          v-if="modoSoloVista && !modoAprobacion"
          color="grey-8"
          class="q-mt-sm q-pa-sm text-uppercase"
          align="middle"
        >
          <q-icon name="visibility" size="18px" class="q-mr-xs" />
          Modo solo lectura
        </q-badge>
      </q-card-section>

      <q-separator color="white" />

      <!-- 📸 FOTO Y DATOS -->
      <q-card-section class="row items-center q-col-gutter-md q-mt-md">
        <div class="col-auto text-center">
          <q-avatar size="130px" class="avatar-brillante-prof">
            <img v-if="fotoPreview" :src="fotoPreview" alt="avatar" />
            <template v-else>{{ iniciales }}</template>
          </q-avatar>

          <q-btn
            v-if="editMode && !modoSoloVista && !modoAprobacion"
            class="q-mt-sm full-width btn-foto"
            label="Cambiar foto"
            color="white"
            text-color="primary"
            size="sm"
            @click="pickFile"
          />
          <input
            ref="fileInput"
            type="file"
            class="hidden"
            accept="image/*"
            @change="onFileSelected"
          />
        </div>

        <!-- Datos -->
        <div class="col">
          <div class="row q-col-gutter-sm">
            <div class="col-6">
              <q-input
                v-model="form.nombres"
                label="Nombres"
                outlined
                dense
                :disable="trueOrDisabled"
              />
            </div>
            <div class="col-6">
              <q-input
                v-model="form.apellidos"
                label="Apellidos"
                outlined
                dense
                :disable="trueOrDisabled"
              />
            </div>
          </div>

          <div class="row q-col-gutter-sm q-mt-sm">
            <div class="col-6">
              <q-input
                v-model="form.nombreusuario"
                label="Usuario"
                outlined
                dense
                :disable="trueOrDisabled"
              />
            </div>
            <div class="col-6">
              <q-input
                v-model="form.correo"
                label="Correo"
                type="email"
                outlined
                dense
                :disable="trueOrDisabled"
              />
            </div>
          </div>

          <div class="row q-col-gutter-sm q-mt-sm">
            <div class="col-6">
              <q-input
                v-model="form.telefono"
                label="Teléfono"
                outlined
                dense
                :disable="trueOrDisabled"
              />
            </div>
            <div class="col-6">
              <q-input
                v-model="form.especialidad"
                label="Especialidad"
                outlined
                dense
                :disable="trueOrDisabled"
              />
            </div>
          </div>
        </div>
      </q-card-section>

      <q-separator color="white" />

      <!-- 🌐 ENLACES -->
      <q-card-section>
        <div class="text-subtitle2 text-white q-mb-sm">Perfiles y enlaces</div>
        <div class="row q-col-gutter-md">
          <div class="col-4">
            <q-input
              v-model="form.linkedin_url"
              label="LinkedIn"
              outlined
              dense
              :disable="trueOrDisabled"
            />
          </div>
          <div class="col-4">
            <q-input
              v-model="form.github_url"
              label="GitHub"
              outlined
              dense
              :disable="trueOrDisabled"
            />
          </div>
          <div class="col-4">
            <q-input
              v-model="form.web_url"
              label="Sitio Web"
              outlined
              dense
              :disable="trueOrDisabled"
            />
          </div>
        </div>

        <q-input
          v-model="form.bio"
          label="Biografía"
          type="textarea"
          outlined
          dense
          autogrow
          class="q-mt-sm"
          :disable="trueOrDisabled"
        />
      </q-card-section>

      <q-separator color="white" />

      <!-- 💼 EXPERIENCIA -->
      <q-card-section>
        <div class="text-subtitle2 text-white q-mb-sm">Experiencia laboral</div>
        <div class="row q-col-gutter-md">
          <div class="col-6">
            <q-input
              v-model="form.empresa"
              label="Empresa"
              outlined
              dense
              :disable="trueOrDisabled"
            />
          </div>
          <div class="col-6">
            <q-input
              v-model="form.cargo"
              label="Cargo"
              outlined
              dense
              :disable="trueOrDisabled"
            />
          </div>
        </div>

        <div class="row q-col-gutter-md q-mt-sm">
          <div class="col-6">
            <q-input
              v-model="form.fecha_inicio"
              type="date"
              label="Inicio"
              outlined
              dense
              :disable="trueOrDisabled"
            />
          </div>
          <div class="col-6">
            <q-input
              v-model="form.fecha_fin"
              type="date"
              label="Fin"
              outlined
              dense
              :disable="trueOrDisabled"
            />
          </div>
        </div>

        <q-input
          v-model="form.detalles"
          label="Detalles"
          type="textarea"
          outlined
          dense
          autogrow
          class="q-mt-sm"
          :disable="trueOrDisabled"
        />
      </q-card-section>

      <q-separator color="white" />

      <!-- ⚙️ BOTONES -->
      <q-card-actions align="right" class="q-mt-sm">
        <!-- 👨‍🏫 Profesor -->
        <template v-if="!modoSoloVista && !modoAprobacion">
          <q-btn
            v-if="!editMode"
            label="Editar perfil"
            class="boton-glow"
            color="orange"
            icon="edit"
            @click="editMode = true"
          />
          <q-btn
            v-if="editMode"
            label="Guardar cambios"
            class="boton-glow"
            color="orange"
            icon="save"
            :loading="loading"
            @click="updateProfile"
          />
          <q-btn
            v-if="editMode"
            flat
            label="Cancelar"
            color="grey-4"
            @click="cancelEdit"
          />
        </template>

        <!-- 🧑‍⚖️ Admin modo aprobación -->
        <template v-if="modoAprobacion">
          <q-btn
            color="green-6"
            class="boton-glow"
            label="Aprobar"
            icon="check"
            @click="cambiarEstado('aprobado')"
          />
          <q-btn
            color="red-6"
            class="boton-glow"
            label="Rechazar"
            icon="close"
            @click="cambiarEstado('rechazado')"
          />
        </template>

        <q-btn
          flat
          label="Volver"
          color="grey-4"
          icon="arrow_back"
          @click="$router.back()"
        />
      </q-card-actions>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { api } from "boot/axios";
import { useQuasar } from "quasar";
import { useAuthStore } from "stores/auth";

const route = useRoute();
const router = useRouter();
const $q = useQuasar();
const auth = useAuthStore();

const modoSoloVista = ref(false);
const modoAprobacion = ref(false);
const form = ref({});
const fotoPreview = ref(null);
const editMode = ref(false);
const loading = ref(false);
const originalData = ref({});
const fileInput = ref(null);

// 🔎 Computed para deshabilitar campos
const trueOrDisabled = computed(
  () => !editMode.value || modoSoloVista.value || modoAprobacion.value
);

onMounted(() => {
  // ✅ Detección automática de modo según ruta y rol
  if (auth.isAdmin) {
    modoSoloVista.value = true;
  }
  if (route.name?.includes("admin") || route.query.vista === "solo") {
    modoSoloVista.value = true;
  }
  if (route.name === "admin-profesor-detalle") {
    modoAprobacion.value = true;
  }
  loadProfile();
});

const iniciales = computed(() => {
  if (!form.value.nombres || !form.value.apellidos) return "P";
  return (
    form.value.nombres.charAt(0).toUpperCase() +
    form.value.apellidos.charAt(0).toUpperCase()
  );
});

async function loadProfile() {
  try {
    const id = route.params.idprofesor || route.params.idusuario;
    let resp;

    if (modoAprobacion.value || modoSoloVista.value) {
      resp = await api.get(`/admin/profesores/${id}`);
    } else {
      resp = await api.get("/me/profile/profesor");
    }

    const u = resp.data.user ?? resp.data;
    form.value = { ...u };
    fotoPreview.value = u.foto_url;
    originalData.value = { ...u };
  } catch (err) {
    console.error("❌ Error cargando perfil:", err);
    $q.notify({ type: "negative", message: "Error al cargar perfil" });
  }
}

function pickFile() {
  fileInput.value.click();
}

function onFileSelected(e) {
  const file = e.target.files[0];
  if (!file) return;
  fotoPreview.value = URL.createObjectURL(file);
}

function cancelEdit() {
  editMode.value = false;
  form.value = { ...originalData.value };
  fotoPreview.value = originalData.value.foto_url;
}

async function updateProfile() {
  loading.value = true;
  try {
    await api.patch("/me/profile/profesor", form.value);
    $q.notify({ type: "positive", message: "Perfil actualizado con éxito" });
    editMode.value = false;
    loadProfile();
  } catch (err) {
    console.error(err);
    $q.notify({ type: "negative", message: "Error al actualizar" });
  } finally {
    loading.value = false;
  }
}

async function cambiarEstado(estado) {
  try {
    const id = route.params.idprofesor || route.params.idusuario;
    await api.post(`/admin/profesores/${id}/estado`, { estado });
    $q.notify({
      type: estado === "aprobado" ? "positive" : "warning",
      message: `Profesor ${estado}`,
    });
    router.push({ name: "admin-solicitudes" });
  } catch {
    $q.notify({ type: "negative", message: "Error al cambiar estado" });
  }
}
</script>

<style scoped>
/* 🌌 Fondo general tipo estudiante/profesor */
.perfil-profesor-page {
  background: radial-gradient(circle at 20% 20%, #19193b, #111836 80%);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

/* Triángulos de luz animados */
.perfil-profesor-page::before,
.perfil-profesor-page::after {
  content: "";
  position: fixed;
  width: 520px;
  height: 520px;
  background: linear-gradient(135deg, rgba(184, 58, 45, 1), transparent);
  clip-path: polygon(50% 0, 0 100%, 100% 100%);
  opacity: 0.45;
  filter: blur(10px);
  z-index: 1;
  animation: triMove 7s ease-in-out infinite alternate;
  box-shadow: 0 0 55px rgba(184, 58, 45, 0.9);
}

.perfil-profesor-page::after {
  background: linear-gradient(135deg, rgba(120, 170, 255, 1), transparent);
  top: auto;
  bottom: -20%;
  right: -25%;
  left: auto;
  animation: triMove2 7s ease-in-out infinite alternate;
  opacity: 0.55;
  box-shadow: 0 0 70px rgba(120, 170, 255, 1);
}

@keyframes triMove {
  0% {
    top: -30%;
    left: -25%;
    transform: translate(0, 0) rotate(0deg);
  }
  25% {
    top: -10%;
    left: 10%;
    transform: translate(20px, -10px) rotate(15deg);
  }
  50% {
    top: 5%;
    left: 40%;
    transform: translate(-20px, 10px) rotate(30deg);
  }
  75% {
    top: -15%;
    left: 60%;
    transform: translate(10px, -15px) rotate(20deg);
  }
  100% {
    top: -30%;
    left: 80%;
    transform: translate(-15px, 20px) rotate(35deg);
  }
}

@keyframes triMove2 {
  0% {
    bottom: -25%;
    right: -30%;
    transform: translate(0, 0) rotate(0deg);
  }
  25% {
    bottom: -5%;
    right: 0%;
    transform: translate(-15px, 10px) rotate(-20deg);
  }
  50% {
    bottom: 15%;
    right: 20%;
    transform: translate(20px, -10px) rotate(-35deg);
  }
  75% {
    bottom: 0%;
    right: 40%;
    transform: translate(-10px, 5px) rotate(-25deg);
  }
  100% {
    bottom: -20%;
    right: 60%;
    transform: translate(15px, -15px) rotate(-40deg);
  }
}

/* 💙 Card tipo glass como la de estudiante */
.perfil-card-profesor {
  position: relative;
  z-index: 2;
  background: rgba(25, 25, 59, 0.9);
  border-radius: 20px;
  width: 100%;
  max-width: 850px;
  color: white;
  box-shadow: 0 24px 45px rgba(0, 0, 0, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(18px);
  transition: 0.3s ease;
  font-size: 1.02rem;
}

/* ✨ Encabezado */
.encabezado-profesor {
  border-radius: 16px;
  padding: 1.4rem 1rem;
  background: linear-gradient(
    120deg,
    rgba(25, 25, 59, 0.9),
    rgba(184, 58, 45, 0.7)
  );
  box-shadow: 0 0 20px rgba(255, 107, 107, 0.4);
}

/* Texto del título con degradado */
.encabezado-titulo {
  background: linear-gradient(90deg, #ecf0f1, #ff6b6b, #b83a2d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 14px rgba(255, 107, 107, 0.6);
}

/* 🟣 Avatar */
.avatar-brillante-prof {
  background: linear-gradient(135deg, #b83a2d, #ff6b6b);
  color: #ffffff;
  border: 3px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 0 25px rgba(255, 140, 140, 0.7);
  font-size: 48px;
  font-weight: bold;
}

/* Botón foto */
.btn-foto {
  border-radius: 10px;
}

/* Inputs estilo estudiante/profesor */
.perfil-card-profesor :deep(.q-field__control) {
  background: rgba(255, 255, 255, 0.06) !important;
  border-radius: 12px !important;
  border: 1px solid rgba(255, 255, 255, 0.18) !important;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.45);
  transition: all 0.25s ease;
}

.perfil-card-profesor :deep(.q-field--focused .q-field__control) {
  border-color: #ff6b6b !important;
  background: rgba(255, 255, 255, 0.12) !important;
  box-shadow: 0 0 18px rgba(255, 107, 107, 0.5);
}

.perfil-card-profesor :deep(.q-field__label) {
  color: #ecf0f1 !important;
  font-weight: 600;
}

.perfil-card-profesor :deep(.q-field__native),
.perfil-card-profesor :deep(.q-field__input) {
  color: #ffffff !important;
  font-size: 1rem;
}

/* 💾 Botones principales tipo CTA naranja */
.boton-glow {
  font-weight: 700;
  font-size: 1rem;
  border-radius: 12px;
  padding: 10px 24px;
  color: #ffffff !important;
  background: linear-gradient(135deg, #ffb347, #ff8c1a) !important;
  box-shadow: 0 0 24px rgba(255, 140, 26, 0.7);
  transition: 0.25s;
}
.boton-glow:hover {
  transform: translateY(-1px);
  box-shadow: 0 0 32px rgba(255, 140, 26, 0.95);
}

/* 🧩 Secciones internas */
.perfil-card-profesor .q-card-section {
  background: rgba(255, 255, 255, 0.02);
  border-radius: 14px;
  margin-bottom: 12px;
}

.q-separator {
  opacity: 0.2;
}
</style>

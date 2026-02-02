<template>
  <q-page class="register-page">
    <!-- Fondo animado con burbujas -->
    <div class="bubble-bg">
      <div class="bubble bubble-1"></div>
      <div class="bubble bubble-2"></div>
      <div class="bubble bubble-3"></div>
      <div class="bubble bubble-4"></div>
    </div>

    <!-- Ondas de fondo -->
    <div class="wave-bg">
      <div class="wave"></div>
    </div>

    <!-- Contenedor principal (similar a crear cuenta) -->
    <div class="register-container">
      <!-- Header -->
      <div class="register-header">
        <div class="logo">👨‍🏫</div>
        <h1 class="register-title">Completa tu perfil docente</h1>
        <p class="register-subtitle">
          Esta información aparecerá en tus cursos y ayudará a los estudiantes a
          conocerte mejor
        </p>
      </div>

      <!-- ✅ Mensajes éxito / error con mismo estilo que crear cuenta -->
      <div v-if="successMsg" class="banner-success">
        {{ successMsg }}
      </div>

      <div v-if="errors.general" class="banner-error">
        {{ errors.general }}
      </div>

      <!-- ✅ Formulario -->
      <q-form @submit.prevent="onSubmit" class="register-form" ref="formRef">
        <!-- Datos básicos -->
        <q-card-section class="row q-col-gutter-md items-start">
          <!-- 📷 Foto -->
          <div class="col-12 col-md-3 text-center">
            <q-avatar size="120px" color="primary" text-color="white">
              <template v-if="fotoUrl">
                <img :src="fotoUrl" alt="avatar" />
              </template>
              <template v-else>
                {{ iniciales }}
              </template>
            </q-avatar>

            <q-btn
              class="q-mt-md full-width submit-button"
              label="Seleccionar foto"
              color="primary"
              size="sm"
              no-caps
              @click="pickFile"
            />
            <input
              ref="fileInput"
              type="file"
              class="hidden"
              accept="image/*"
              @change="uploadFoto"
            />
            <div class="text-caption text-grey-6 q-mt-sm">
              JPG, PNG máx. 2MB
            </div>
            <!-- Error foto obligatoria -->
            <div v-if="fe.foto" class="text-negative q-mt-xs">
              {{ fe.foto }}
            </div>
          </div>

          <!-- 📋 Campos -->
          <div class="col-12 col-md-9 row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model.trim="form.nombres"
                label="Nombre completo *"
                outlined
                dense
                disable
                class="custom-input"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model.trim="form.especialidad"
                label="Título profesional *"
                outlined
                dense
                class="custom-input"
                :error="!!fe.especialidad"
                :error-message="fe.especialidad"
              />
            </div>

            <div class="col-12">
              <q-input
                v-model.trim="form.bio"
                label="Descripción profesional *"
                type="textarea"
                outlined
                dense
                autogrow
                class="custom-input"
                :error="!!fe.bio"
                :error-message="fe.bio"
              />
            </div>

            <div class="col-12 col-sm-6">
              <q-input
                v-model.trim="form.direccion"
                label="Dirección *"
                outlined
                dense
                class="custom-input"
                :error="!!fe.direccion"
                :error-message="fe.direccion"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model.trim="form.pais"
                label="País *"
                outlined
                dense
                class="custom-input"
                :error="!!fe.pais"
                :error-message="fe.pais"
              />
            </div>
          </div>
        </q-card-section>

        <!-- 🌐 Redes y portafolio (OPCIONALES) -->
        <q-separator spaced />
        <q-card-section>
          <div class="text-subtitle1 text-primary q-mb-md">
            Redes y portafolio (opcional)
          </div>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4">
              <q-input
                v-model.trim="form.linkedin_url"
                label="LinkedIn"
                outlined
                dense
                clearable
                class="custom-input"
                :rules="[
                  (val) =>
                    !val || val.startsWith('http') || 'Debe ser una URL válida',
                ]"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model.trim="form.github_url"
                label="GitHub"
                outlined
                dense
                clearable
                class="custom-input"
                :rules="[
                  (val) =>
                    !val || val.startsWith('http') || 'Debe ser una URL válida',
                ]"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model.trim="form.web_url"
                label="Sitio web"
                outlined
                dense
                clearable
                class="custom-input"
                :rules="[
                  (val) =>
                    !val || val.startsWith('http') || 'Debe ser una URL válida',
                ]"
              />
            </div>
          </div>
        </q-card-section>

        <!-- 🏢 Experiencia laboral (OPCIONAL) -->
        <q-separator spaced />
        <q-card-section>
          <div class="text-subtitle1 text-primary q-mb-md">
            Experiencia laboral (opcional)
          </div>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model.trim="form.empresa"
                label="Empresa"
                outlined
                dense
                class="custom-input"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model.trim="form.cargo"
                label="Cargo"
                outlined
                dense
                class="custom-input"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="form.fecha_inicio"
                type="date"
                label="Fecha inicio"
                outlined
                dense
                class="custom-input"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="form.fecha_fin"
                type="date"
                label="Fecha fin"
                outlined
                dense
                class="custom-input"
              />
            </div>
            <div class="col-12">
              <q-input
                v-model.trim="form.detalles"
                label="Detalles de la experiencia"
                type="textarea"
                outlined
                dense
                autogrow
                class="custom-input"
              />
            </div>
          </div>
        </q-card-section>

        <!-- Botones -->
        <q-card-actions align="between" class="q-pa-md">
          <div class="row items-center q-gutter-sm">
            <q-btn
              flat
              label="Cancelar"
              color="grey-5"
              no-caps
              @click="cancelarRegistro"
            />
            <q-btn flat label="Volver" color="grey-6" no-caps @click="volver" />
          </div>

          <q-btn
            unelevated
            color="primary"
            label="Finalizar registro"
            type="submit"
            :loading="loading"
            :disable="loading"
          />
        </q-card-actions>
      </q-form>
    </div>
  </q-page>
</template>

<script setup>
import axios from "axios";
import { ref, reactive, computed, onMounted, watch } from "vue";
import { useRouter } from "vue-router";
import { useRegistroProfesorStore } from "src/stores/RegistroProfesorStore";

const router = useRouter();
const registroProfesorStore = useRegistroProfesorStore();

const loading = ref(false);
const successMsg = ref("");
const errors = reactive({ general: "" });
const formRef = ref(null);
const idusuario = ref(null); // id del usuario en BD

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: { Accept: "application/json" },
});

// =========================
//  Datos iniciales de store
// =========================
const cuentaStore = registroProfesorStore.cuenta || {};
const perfilInicial = registroProfesorStore.perfil || {};

// Formulario
const form = reactive({
  // nombre completo solo para mostrar
  nombres:
    cuentaStore.nombres || cuentaStore.apellidos
      ? `${cuentaStore.nombres || ""} ${cuentaStore.apellidos || ""}`.trim()
      : "",
  apellidos: cuentaStore.apellidos || "",
  correo: cuentaStore.correo || "",

  especialidad: perfilInicial.especialidad || "",
  bio: perfilInicial.bio || "",
  direccion: perfilInicial.direccion || "",
  pais: perfilInicial.pais || "",

  empresa: perfilInicial.empresa || "",
  cargo: perfilInicial.cargo || "",
  fecha_inicio: perfilInicial.fecha_inicio || "",
  fecha_fin: perfilInicial.fecha_fin || "",
  detalles: perfilInicial.detalles || "",

  linkedin_url: perfilInicial.linkedin_url || "",
  github_url: perfilInicial.github_url || "",
  web_url: perfilInicial.web_url || "",
});

const fotoUrl = ref(null);
const fileInput = ref(null);

// 🔴 Errores por campo
const fe = reactive({
  foto: "",
  especialidad: "",
  bio: "",
  direccion: "",
  pais: "",
});

// Iniciales si no hay foto
const iniciales = computed(() => {
  const n = cuentaStore.nombres || "";
  const a = cuentaStore.apellidos || "";
  if (!n && !a) return "U";
  return (n.charAt(0) || "U").toUpperCase() + (a.charAt(0) || "").toUpperCase();
});

// =========================
//  Crear usuario en BD
// =========================
async function crearUsuarioDesdeStore() {
  const c = registroProfesorStore.cuenta;

  // Si no viene del flujo correcto, lo mandamos al login
  if (!c || c.idrol !== 2) {
    router.push({ name: "login" });
    return;
  }

  // Si ya tenemos idusuario guardado en el store, solo lo reutilizamos
  if (c.idusuario) {
    idusuario.value = c.idusuario;
    return;
  }

  try {
    loading.value = true;
    errors.general = "";

    const payload = {
      nombres: c.nombres,
      apellidos: c.apellidos,
      correo: c.correo,
      nombreusuario: c.nombreusuario,
      telefono: c.telefono,
      password: c.password,
      password_confirmation: c.password_confirmation,
      idrol: c.idrol, // 2 = profesor
    };

    const { data } = await api.post("/register", payload);

    const newId = data.user.idusuario || data.user.id;
    idusuario.value = newId;

    // Guardamos idusuario también en el store (y en localStorage)
    registroProfesorStore.setCuenta({ idusuario: newId });
  } catch (err) {
    console.error("❌ Error creando usuario profesor:", err.response || err);
    errors.general =
      err?.response?.data?.message || "No se pudo crear la cuenta de profesor.";
  } finally {
    loading.value = false;
  }
}

// =========================
//  Sincronizar perfil con store (draft)
// =========================
watch(
  form,
  () => {
    registroProfesorStore.setPerfil({
      especialidad: form.especialidad,
      bio: form.bio,
      direccion: form.direccion,
      pais: form.pais,
      empresa: form.empresa,
      cargo: form.cargo,
      fecha_inicio: form.fecha_inicio,
      fecha_fin: form.fecha_fin,
      detalles: form.detalles,
      linkedin_url: form.linkedin_url,
      github_url: form.github_url,
      web_url: form.web_url,
    });
  },
  { deep: true }
);

// =========================
//  Foto
// =========================
function pickFile() {
  if (!idusuario.value) {
    errors.general = "Espera un momento mientras creamos tu cuenta...";
    return;
  }
  fileInput.value && fileInput.value.click();
}

// Subir foto inmediatamente al backend (usando idusuario)
async function uploadFoto(e) {
  const file = e.target.files[0];
  if (!file) return;

  if (!idusuario.value) {
    errors.general = "Aún no se ha creado la cuenta del profesor.";
    return;
  }

  fe.foto = "";

  const fd = new FormData();
  fd.append("idusuario", idusuario.value);
  fd.append("foto", file);

  try {
    const { data } = await api.post("/register/profesor/foto", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    fotoUrl.value = data.user.foto_url;
  } catch (err) {
    console.error("❌ Error subiendo foto:", err.response?.data || err);
    errors.general = "No se pudo subir la foto.";
  }
}

// =========================
//  Validación
// =========================
function validateAll() {
  fe.foto = !fotoUrl.value ? "La foto es obligatoria." : "";

  fe.especialidad = !form.especialidad
    ? "El título profesional es obligatorio."
    : "";

  fe.bio = !form.bio
    ? "La descripción es obligatoria."
    : form.bio.length < 20
    ? "Mínimo 20 caracteres."
    : "";

  fe.direccion = !form.direccion
    ? "La dirección es obligatoria."
    : form.direccion.length < 5
    ? "La dirección es muy corta."
    : "";

  fe.pais = !form.pais ? "Debes ingresar el país." : "";
}

const canSubmit = computed(() => {
  return (
    !!fotoUrl.value &&
    !!form.especialidad &&
    !!form.bio &&
    form.bio.length >= 20 &&
    !!form.direccion &&
    form.direccion.length >= 5 &&
    !!form.pais
  );
});

// =========================
//  Botones
// =========================
function volver() {
  // volver al paso de crear cuenta (sin romper historial)
  router.push({ name: "register" });
}

function cancelarRegistro() {
  // limpiar todo el flujo de profesor y mandar a login
  registroProfesorStore.reset();
  router.push({ name: "login" });
}

// Guardar perfil profesor y finalizar registro
async function onSubmit() {
  validateAll();

  const hasErrors = Object.values(fe).some((msg) => !!msg);
  if (hasErrors || !canSubmit.value) {
    errors.general = "Por favor completa los campos obligatorios.";
    return;
  }

  if (!idusuario.value) {
    errors.general = "No se detectó el usuario profesor. Recarga la página.";
    return;
  }

  loading.value = true;
  errors.general = "";
  successMsg.value = "";

  try {
    await api.post("/register/profesor", {
      idusuario: idusuario.value,
      especialidad: form.especialidad,
      bio: form.bio,
      direccion: form.direccion,
      pais: form.pais,
      empresa: form.empresa,
      cargo: form.cargo,
      fecha_inicio: form.fecha_inicio,
      fecha_fin: form.fecha_fin,
      detalles: form.detalles,
      linkedin_url: form.linkedin_url,
      github_url: form.github_url,
      web_url: form.web_url,
    });

    successMsg.value = "Perfil docente guardado correctamente.";

    // Registro completo → limpiamos flujo profesor
    registroProfesorStore.reset();

    setTimeout(() => {
      router.push({ name: "login" });
    }, 800);
  } catch (e) {
    console.error("❌ Error guardando perfil:", e.response || e);
    errors.general = e?.response?.data?.message || "No se pudo guardar.";
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  crearUsuarioDesdeStore();
});
</script>

<style lang="scss" scoped>
// Variables de colores
$primary: #b83a2d;
$accent: #ff6b6b;
$secondary: #ecf0f1;
$neutral: #7f8c8d;
$bg-dark: #111836;
$bg-card: #19193b;
$warning: #f39c12;

.register-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $bg-dark;
  position: relative;
  overflow-x: hidden;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  padding: 1.2rem 0;
}

/* ---------- Fondo animado ---------- */

.bubble-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
}

.bubble {
  position: absolute;
  border-radius: 50%;
  opacity: 0.1;
  animation: bubbleFloat 20s infinite ease-in-out;

  &.bubble-1 {
    width: 120px;
    height: 120px;
    background: radial-gradient(circle, $accent, $primary);
    left: 10%;
    animation-delay: 0s;
  }

  &.bubble-2 {
    width: 80px;
    height: 80px;
    background: radial-gradient(circle, $warning, $accent);
    left: 80%;
    animation-delay: 5s;
  }

  &.bubble-3 {
    width: 200px;
    height: 200px;
    background: radial-gradient(circle, $primary, $bg-card);
    left: 60%;
    animation-delay: 10s;
  }

  &.bubble-4 {
    width: 60px;
    height: 60px;
    background: radial-gradient(circle, $accent, transparent);
    left: 30%;
    animation-delay: 15s;
  }
}

@keyframes bubbleFloat {
  0%,
  100% {
    transform: translateY(100vh) scale(0) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 0.1;
    transform: scale(1);
  }
  90% {
    opacity: 0.1;
  }
  100% {
    transform: translateY(-20vh) scale(1.2) rotate(360deg);
    opacity: 0;
  }
}

/* Ondas de fondo */

.wave-bg {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 200px;
  background: linear-gradient(180deg, transparent, rgba(255, 107, 107, 0.05));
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
    rgba(184, 58, 45, 0.1),
    transparent,
    rgba(255, 107, 107, 0.1),
    transparent
  );
  animation: wave 15s ease-in-out infinite;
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

/* ---------- Contenedor principal ---------- */

.register-container {
  background: rgba(25, 25, 59, 0.25);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  padding: 1.7rem 2rem;
  width: 100%;
  max-width: 1000px; // un poco más ancho que el registro normal
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 25px 45px rgba(0, 0, 0, 0.2);
  animation: fadeInUp 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
  z-index: 2;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 107, 107, 0.5),
      transparent
    );
    border-radius: 20px 20px 0 0;
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translate3d(0, 40px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

/* ---------- Header ---------- */

.register-header {
  text-align: center;
  margin-bottom: 0.9rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.1rem;
}

.logo {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, $primary, $accent);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  color: white;
  animation: logoSpin 2s ease-in-out infinite;
  cursor: pointer;

  &:hover {
    animation: logoSpin 0.5s ease-in-out;
  }
}

@keyframes logoSpin {
  0%,
  100% {
    transform: rotate(0deg) scale(1);
  }
  50% {
    transform: rotate(180deg) scale(1.1);
  }
}

.register-title {
  color: $secondary;
  font-size: 1.7rem;
  font-weight: 500;
  margin: 0;
  line-height: 1.1;
  background: linear-gradient(135deg, $secondary, $accent);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.register-subtitle {
  color: $neutral;
  font-size: 1rem;
  margin: 0;
  margin-top: 0.15rem;
  line-height: 1.2;
}

/* ---------- Banners ---------- */

.banner-success,
.banner-error {
  padding: 0.7rem;
  border-radius: 10px;
  margin-bottom: 0.65rem;
  font-size: 0.9rem;
}

.banner-success {
  background: rgba(76, 175, 80, 0.15);
  border: 1px solid rgba(76, 175, 80, 0.3);
  color: #4caf50;
}

.banner-error {
  background: rgba(244, 67, 54, 0.15);
  border: 1px solid rgba(244, 67, 54, 0.3);
  color: #f44336;
}

/* ---------- Formulario ---------- */

.register-form {
  width: 100%;
}

/* Wrapper de cada input */
.form-group {
  margin-bottom: 0.5rem;
  position: relative;
}

.input-wrapper {
  position: relative;
}

/* Inputs compactos con letra más grande */

:deep(.custom-input) {
  .q-field__control {
    background: rgba(255, 255, 255, 0.08) !important;
    border: 1px solid rgba(255, 255, 255, 0.2) !important;
    border-radius: 12px !important;
    backdrop-filter: blur(10px);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

    &:before,
    &:after {
      display: none !important;
    }
  }

  .q-field__native {
    color: $secondary !important;
    padding: 0.75rem 1rem 0.45rem !important;
    font-size: 1rem;
    background: transparent !important;
  }

  .q-field__control-container {
    background: transparent !important;
  }

  input,
  textarea {
    background: transparent !important;
  }

  &.q-field--focused {
    .q-field__control {
      border-color: $accent !important;
      background: rgba(255, 255, 255, 0.12) !important;
      box-shadow: 0 0 0 3px rgba(255, 107, 107, 0.15) !important;
      transform: translateY(-1px);
    }
  }
}

/* >>> NUEVO: labels (nombre del input) en blanco <<< */
:deep(.q-field__label) {
  color: $secondary !important; // blanco suave
  opacity: 0.9 !important;
}

/* >>> NUEVO: placeholder (ej: dd/mm/aaaa) más claro <<< */
:deep(.q-field__native::placeholder) {
  color: rgba(236, 240, 241, 0.8) !important; // casi blanco
}

/* Botones */

.button-group {
  display: flex;
  justify-content: flex-end;
  margin-top: 1rem;
}

:deep(.submit-button) {
  padding: 0.9rem 1.5rem !important;
  background: linear-gradient(135deg, $primary, $accent) !important;
  border: none !important;
  border-radius: 12px !important;
  color: white !important;
  font-size: 1rem !important;
  font-weight: 600 !important;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.3),
      transparent
    );
    transition: left 0.6s ease;
  }

  &:hover {
    transform: translateY(-2px) !important;
    box-shadow: 0 15px 35px rgba(184, 58, 45, 0.4) !important;

    &::before {
      left: 100%;
    }
  }

  &:active {
    transform: translateY(0) !important;
  }
}

/* Responsive */

@media (max-width: 768px) {
  .register-container {
    margin: 0.6rem;
    padding: 1.6rem 1.3rem;
    max-width: 100%;
  }
}

@media (max-width: 480px) {
  .register-page {
    padding: 0.6rem 0;
  }

  .register-container {
    margin: 0.4rem;
    padding: 1.3rem 0.9rem;
  }

  .button-group {
    justify-content: center;
  }
}
</style>

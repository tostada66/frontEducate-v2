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

    <!-- Contenedor principal -->
    <div class="register-container">
      <!-- Header -->
      <div class="register-header">
        <div class="logo">👤</div>
        <h1 class="register-title">Crear cuenta</h1>
        <p class="register-subtitle">Regístrate para empezar a aprender</p>
      </div>

      <!-- Banner éxito -->
      <div v-if="successMsg" class="banner-success">
        {{ successMsg }}
      </div>

      <!-- Banner error -->
      <div v-if="errors.general" class="banner-error">
        {{ errors.general }}
      </div>

      <!-- Formulario -->
      <q-form @submit.prevent="onSubmit" class="register-form">
        <!-- Fila 1: Nombres y Apellidos -->
        <div class="form-row">
          <div class="form-group">
            <div class="input-wrapper">
              <q-input
                ref="refNombres"
                v-model.trim="form.nombres"
                class="custom-input"
                :error="!!fe.nombres"
                :error-message="fe.nombres"
                outlined
                maxlength="50"
                @focus="nombresFocused = true"
                @blur="
                  nombresFocused = false;
                  touchAndValidate('nombres');
                "
                @update:model-value="onNamesInput('nombres')"
              />
              <label
                class="floating-label"
                :class="{ active: form.nombres || nombresFocused }"
              >
                Nombres *
              </label>
            </div>
          </div>

          <div class="form-group">
            <div class="input-wrapper">
              <q-input
                ref="refApellidos"
                v-model.trim="form.apellidos"
                class="custom-input"
                :error="!!fe.apellidos"
                :error-message="fe.apellidos"
                outlined
                maxlength="50"
                @focus="apellidosFocused = true"
                @blur="
                  apellidosFocused = false;
                  touchAndValidate('apellidos');
                "
                @update:model-value="onNamesInput('apellidos')"
              />
              <label
                class="floating-label"
                :class="{ active: form.apellidos || apellidosFocused }"
              >
                Apellidos *
              </label>
            </div>
          </div>
        </div>

        <!-- Campo Correo -->
        <div class="form-group">
          <div class="input-wrapper">
            <q-input
              ref="refCorreo"
              v-model.trim="form.correo"
              type="email"
              class="custom-input"
              :error="!!fe.correo"
              :error-message="fe.correo"
              outlined
              @focus="correoFocused = true"
              @blur="
                correoFocused = false;
                touchAndValidate('correo');
              "
              @update:model-value="onEmailInput"
            />
            <label
              class="floating-label"
              :class="{ active: form.correo || correoFocused }"
            >
              Correo *
            </label>
          </div>
        </div>

        <!-- Campo Usuario -->
        <div class="form-group">
          <div class="input-wrapper">
            <q-input
              ref="refUsuario"
              v-model.trim="form.nombreusuario"
              class="custom-input"
              :error="!!fe.nombreusuario"
              :error-message="fe.nombreusuario"
              outlined
              @focus="nombreusuarioFocused = true"
              @blur="
                nombreusuarioFocused = false;
                touchAndValidate('nombreusuario');
              "
              @update:model-value="onUsernameInput"
            />
            <label
              class="floating-label"
              :class="{ active: form.nombreusuario || nombreusuarioFocused }"
            >
              Nombre de usuario *
            </label>
            <div class="field-hint">
              3–20: letras, números, punto o guión bajo
            </div>
          </div>
        </div>

        <!-- Campo Teléfono -->
        <div class="form-group">
          <div class="input-wrapper">
            <q-input
              ref="refTelefono"
              v-model.trim="form.telefono"
              type="tel"
              inputmode="numeric"
              maxlength="8"
              class="custom-input"
              :error="!!fe.telefono"
              :error-message="fe.telefono"
              outlined
              @focus="telefonoFocused = true"
              @blur="
                telefonoFocused = false;
                touchAndValidate('telefono');
              "
              @update:model-value="onPhoneInput"
            />
            <label
              class="floating-label"
              :class="{ active: form.telefono || telefonoFocused }"
            >
              Teléfono *
            </label>

            <div class="field-hint">
              Bolivia: 8 dígitos y empieza con 4, 6 o 7
            </div>
          </div>
        </div>

        <!-- Contraseñas -->
        <div class="form-row">
          <div class="form-group">
            <div class="input-wrapper">
              <q-input
                ref="refPassword"
                v-model="form.password"
                :type="showPass ? 'text' : 'password'"
                class="custom-input"
                :error="!!fe.password"
                :error-message="fe.password"
                outlined
                @focus="passwordFocused = true"
                @blur="
                  passwordFocused = false;
                  touchAndValidate('password');
                "
                @update:model-value="onPasswordInput"
              >
                <template #append>
                  <q-btn
                    flat
                    dense
                    round
                    :icon="showPass ? 'visibility_off' : 'visibility'"
                    @click="showPass = !showPass"
                  />
                </template>
              </q-input>
              <label
                class="floating-label"
                :class="{ active: form.password || passwordFocused }"
              >
                Contraseña *
              </label>
            </div>
          </div>

          <div class="form-group">
            <div class="input-wrapper">
              <q-input
                ref="refPasswordConfirm"
                v-model="form.password_confirmation"
                :type="showConfirm ? 'text' : 'password'"
                class="custom-input"
                :error="!!fe.password_confirmation"
                :error-message="fe.password_confirmation"
                outlined
                @focus="passwordConfirmFocused = true"
                @blur="
                  passwordConfirmFocused = false;
                  touchAndValidate('password_confirmation');
                "
                @update:model-value="onPasswordConfirmInput"
              >
                <template #append>
                  <q-btn
                    flat
                    dense
                    round
                    :icon="showConfirm ? 'visibility_off' : 'visibility'"
                    @click="showConfirm = !showConfirm"
                  />
                </template>
              </q-input>
              <label
                class="floating-label"
                :class="{
                  active: form.password_confirmation || passwordConfirmFocused,
                }"
              >
                Confirmar contraseña *
              </label>
            </div>
          </div>
        </div>

        <!-- Botones -->
        <div class="button-group">
          <q-btn
            flat
            label="Cancelar"
            class="back-button"
            no-caps
            @click="cancelarRegistro"
          />
          <q-btn
            unelevated
            label="CREAR CUENTA"
            type="submit"
            :loading="loading"
            :disable="loading"
            class="submit-button"
            no-caps
          />
        </div>
      </q-form>
    </div>
  </q-page>
</template>

<script setup>
import { ref, reactive, computed, nextTick } from "vue";
import { useRouter } from "vue-router";
import { api } from "boot/axios";
import { useRegistroEstudianteStore } from "src/stores/RegistroEstudianteStore";

const router = useRouter();
const registroEstudianteStore = useRegistroEstudianteStore();

// ✅ LÍMITE NORMAL
const MAX_NAME_LEN = 50;

/**
 * ✅ SIEMPRE Estudiante (idrol = 1)
 */
const defaultCuenta = {
  idrol: 1,
  nombres: "",
  apellidos: "",
  correo: "",
  nombreusuario: "",
  telefono: "",
  password: "",
  password_confirmation: "",
};

const cuentaInicial = (() => {
  const cEst = registroEstudianteStore.cuenta;
  if (cEst) return { ...defaultCuenta, ...cEst, idrol: 1 };
  return { ...defaultCuenta };
})();

/* ---------------------- STATE ---------------------- */
const loading = ref(false);
const showPass = ref(false);
const showConfirm = ref(false);
const successMsg = ref("");

/* Floating labels */
const nombresFocused = ref(false);
const apellidosFocused = ref(false);
const correoFocused = ref(false);
const nombreusuarioFocused = ref(false);
const telefonoFocused = ref(false);
const passwordFocused = ref(false);
const passwordConfirmFocused = ref(false);

/* Refs para enfocar el primer error */
const refNombres = ref(null);
const refApellidos = ref(null);
const refCorreo = ref(null);
const refUsuario = ref(null);
const refTelefono = ref(null);
const refPassword = ref(null);
const refPasswordConfirm = ref(null);

/* ---------------------- FORM ---------------------- */
const form = reactive({
  idrol: 1,
  nombres: cuentaInicial.nombres || "",
  apellidos: cuentaInicial.apellidos || "",
  correo: cuentaInicial.correo || "",
  nombreusuario: cuentaInicial.nombreusuario || "",
  telefono: cuentaInicial.telefono || "",
  password: cuentaInicial.password || "",
  password_confirmation: cuentaInicial.password_confirmation || "",
});

/* ---------------------- ERRORES ---------------------- */
const fe = reactive({
  nombres: "",
  apellidos: "",
  correo: "",
  nombreusuario: "",
  telefono: "",
  password: "",
  password_confirmation: "",
});

const errors = reactive({ general: "" });

/* ✅ Para que marque rojo al tocar */
const touched = reactive({
  nombres: false,
  apellidos: false,
  correo: false,
  nombreusuario: false,
  telefono: false,
  password: false,
  password_confirmation: false,
});

/* ---------------------- VALIDACIONES ---------------------- */
const onlyLetters = /^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/;
const usernameRegex = /^[a-zA-Z0-9._]{3,20}$/;
const emailFormatRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// ✅ Bolivia: 8 dígitos y empieza con 4, 6 o 7
const boliviaPhoneRegex = /^[467]\d{7}$/;

/* ---------------------- SANITIZADORES ---------------------- */
function sanitizeNames(field) {
  // ✅ solo letras/espacios y corta a 50
  form[field] = String(form[field] || "")
    .replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ ]/g, "")
    .slice(0, MAX_NAME_LEN);
}

function sanitizePhone() {
  form.telefono = String(form.telefono || "")
    .replace(/[^0-9]/g, "")
    .slice(0, 8);
}

function sanitizeUsername() {
  form.nombreusuario = String(form.nombreusuario || "")
    .replace(/\s+/g, "")
    .replace(/[^a-zA-Z0-9._]/g, "")
    .slice(0, 20);
}

function normalizeEmail() {
  form.correo = String(form.correo || "")
    .toLowerCase()
    .trim();
}

/* ---------------------- VALIDAR LOCAL ---------------------- */
function validateField(k) {
  switch (k) {
    case "nombres": {
      const v = String(form.nombres || "").trim();
      if (!v) fe.nombres = "Obligatorio.";
      else if (v.length > MAX_NAME_LEN)
        fe.nombres = `Máximo ${MAX_NAME_LEN} caracteres.`;
      else if (!onlyLetters.test(v)) fe.nombres = "Solo letras.";
      else fe.nombres = "";
      break;
    }

    case "apellidos": {
      const v = String(form.apellidos || "").trim();
      if (!v) fe.apellidos = "Obligatorio.";
      else if (v.length > MAX_NAME_LEN)
        fe.apellidos = `Máximo ${MAX_NAME_LEN} caracteres.`;
      else if (!onlyLetters.test(v)) fe.apellidos = "Solo letras.";
      else fe.apellidos = "";
      break;
    }

    case "correo":
      fe.correo = !form.correo
        ? "Obligatorio."
        : !emailFormatRegex.test(form.correo)
        ? "Correo inválido. Ej: algo@algo.com"
        : "";
      break;

    case "nombreusuario":
      fe.nombreusuario = !form.nombreusuario
        ? "Obligatorio."
        : !usernameRegex.test(form.nombreusuario)
        ? "Usuario inválido (3–20, letras/números/._)."
        : "";
      break;

    case "telefono": {
      const t = String(form.telefono || "");
      if (!t) {
        fe.telefono = "Obligatorio.";
        break;
      }
      if (t.length !== 8) {
        fe.telefono = "Número inválido: debe tener 8 dígitos.";
        break;
      }
      if (!boliviaPhoneRegex.test(t)) {
        fe.telefono = "Número inválido Bolivia: debe empezar con 4, 6 o 7.";
        break;
      }
      fe.telefono = "";
      break;
    }

    case "password":
      fe.password = !form.password
        ? "Obligatorio."
        : form.password.length < 8
        ? "Mínimo 8 caracteres."
        : "";
      break;

    case "password_confirmation":
      fe.password_confirmation = !form.password_confirmation
        ? "Obligatorio."
        : form.password_confirmation !== form.password
        ? "No coincide."
        : "";
      break;
  }
}

/* ---------------------- EVENTOS PARA ROJO EN VIVO ---------------------- */
function touchAndValidate(field) {
  touched[field] = true;
  validateField(field);
}

function onNamesInput(field) {
  sanitizeNames(field);
  if (touched[field]) validateField(field);
}

function onEmailInput() {
  normalizeEmail();
  if (touched.correo) validateField("correo");
}

function onUsernameInput() {
  sanitizeUsername();
  if (touched.nombreusuario) validateField("nombreusuario");
}

function onPhoneInput() {
  sanitizePhone();
  if (touched.telefono) validateField("telefono");
}

function onPasswordInput() {
  if (touched.password) validateField("password");
  if (touched.password_confirmation) validateField("password_confirmation");
}

function onPasswordConfirmInput() {
  if (touched.password_confirmation) validateField("password_confirmation");
}

/* ---------------------- HELPERS ---------------------- */
function clearFieldErrors() {
  Object.keys(fe).forEach((k) => (fe[k] = ""));
  errors.general = "";
  successMsg.value = "";
}

function buildBannerFromFieldErrors() {
  if (fe.correo?.toLowerCase().includes("registrado")) return fe.correo;
  if (fe.nombreusuario?.toLowerCase().includes("uso")) return fe.nombreusuario;
  if (fe.telefono?.toLowerCase().includes("registr")) return fe.telefono;

  const msgs = [];
  if (fe.correo) msgs.push(`Correo: ${fe.correo}`);
  if (fe.nombreusuario) msgs.push(`Usuario: ${fe.nombreusuario}`);
  if (fe.telefono) msgs.push(`Teléfono: ${fe.telefono}`);
  if (fe.nombres) msgs.push(`Nombres: ${fe.nombres}`);
  if (fe.apellidos) msgs.push(`Apellidos: ${fe.apellidos}`);
  if (fe.password) msgs.push(`Contraseña: ${fe.password}`);
  if (fe.password_confirmation)
    msgs.push(`Confirmación: ${fe.password_confirmation}`);

  return msgs.length
    ? msgs.join(" · ")
    : "No se pudo registrar. Revisa los campos.";
}

async function focusFirstError() {
  await nextTick();
  const order = [
    ["nombres", refNombres],
    ["apellidos", refApellidos],
    ["correo", refCorreo],
    ["nombreusuario", refUsuario],
    ["telefono", refTelefono],
    ["password", refPassword],
    ["password_confirmation", refPasswordConfirm],
  ];

  for (const [key, r] of order) {
    if (fe[key] && r.value && typeof r.value.focus === "function") {
      r.value.focus();
      break;
    }
  }
}

/* ---------------------- MAPEAR ERRORES BACKEND ---------------------- */
function mapBackendErrors(err) {
  if (!err?.response) {
    errors.general =
      err?.userMessage ||
      "No se pudo conectar con el servidor. Verifica tu internet o que el backend esté encendido.";
    return;
  }

  const status = err.response.status;
  const data = err.response.data || {};
  const be = data.errors || {};

  Object.keys(fe).forEach((k) => (fe[k] = ""));

  if (status === 422 && be && typeof be === "object") {
    if (be?.nombres?.[0]) fe.nombres = be.nombres[0];
    if (be?.apellidos?.[0]) fe.apellidos = be.apellidos[0];

    if (be?.correo?.[0]) {
      const msg = String(be.correo[0]);
      const low = msg.toLowerCase();
      if (
        low.includes("already been taken") ||
        low.includes("ya está registrado")
      ) {
        fe.correo = "Este correo ya está registrado.";
      } else if (low.includes("valid email address")) {
        fe.correo =
          "Correo inválido o dominio no válido (revisa que el dominio exista).";
      } else {
        fe.correo = msg;
      }
    }

    if (be?.nombreusuario?.[0]) {
      const msg = String(be.nombreusuario[0]);
      const low = msg.toLowerCase();
      fe.nombreusuario =
        low.includes("already been taken") || low.includes("ya está registrado")
          ? "Este nombre de usuario ya está en uso."
          : msg;
    }

    if (be?.telefono?.[0]) {
      const msg = String(be.telefono[0]);
      const low = msg.toLowerCase();
      fe.telefono =
        low.includes("already been taken") || low.includes("ya está registrado")
          ? "Este teléfono ya está registrado."
          : msg;
    }

    if (be?.password?.[0]) fe.password = be.password[0];
    if (be?.password_confirmation?.[0])
      fe.password_confirmation = be.password_confirmation[0];

    errors.general = buildBannerFromFieldErrors();
    return;
  }

  if (status >= 500) {
    errors.general = "Error del servidor. Intenta de nuevo en unos segundos.";
    return;
  }

  errors.general =
    data?.message || "No se pudo completar el registro. Intenta de nuevo.";
}

/* ---------------------- CAN SUBMIT (solo info) ---------------------- */
const canSubmit = computed(() => {
  return (
    form.nombres &&
    form.apellidos &&
    form.correo &&
    form.nombreusuario &&
    form.telefono &&
    form.password &&
    form.password_confirmation &&
    emailFormatRegex.test(form.correo) &&
    usernameRegex.test(form.nombreusuario) &&
    boliviaPhoneRegex.test(form.telefono) &&
    form.password.length >= 8 &&
    form.password_confirmation === form.password
  );
});

/* ---------------------- CANCELAR ---------------------- */
function cancelarRegistro() {
  registroEstudianteStore.reset();
  router.replace({ name: "login" });
}

/* ---------------------- validar DNS de correo ---------------------- */
async function validateEmailDnsOrFail() {
  if (!emailFormatRegex.test(form.correo)) {
    fe.correo = "Correo inválido. Ej: algo@algo.com";
    errors.general = buildBannerFromFieldErrors();
    await focusFirstError();
    return false;
  }

  try {
    await api.post("/auth/validate-email", { correo: form.correo });
    return true;
  } catch (e) {
    if (e?.response?.status === 422) {
      const data = e?.response?.data || {};
      const msg = data?.errors?.correo?.[0] || data?.message;
      fe.correo = msg
        ? "Correo inválido o dominio no válido (revisa que el dominio exista)."
        : "No se pudo validar el correo. Intenta de nuevo.";
      errors.general = fe.correo;
      await focusFirstError();
      return false;
    }

    if (!e?.response) {
      errors.general =
        "No se pudo conectar con el servidor. Verifica tu internet o que el backend esté encendido.";
      return false;
    }

    errors.general = "No se pudo validar el correo. Intenta de nuevo.";
    return false;
  }
}

/* ---------------------- SUBMIT ---------------------- */
async function onSubmit() {
  form.idrol = 1;
  clearFieldErrors();

  // ✅ marcar como tocados para que se pongan rojos al apretar el botón
  Object.keys(touched).forEach((k) => (touched[k] = true));

  // valida local primero
  Object.keys(fe).forEach((k) => validateField(k));
  const hasErrors = Object.values(fe).some(Boolean);

  if (hasErrors) {
    errors.general = buildBannerFromFieldErrors();
    await focusFirstError();
    return;
  }

  loading.value = true;

  try {
    const okEmail = await validateEmailDnsOrFail();
    if (!okEmail) return;

    const { data } = await api.post("/register", {
      nombres: form.nombres,
      apellidos: form.apellidos,
      correo: form.correo,
      nombreusuario: form.nombreusuario,
      telefono: form.telefono,
      password: form.password,
      password_confirmation: form.password_confirmation,
    });

    registroEstudianteStore.setCuenta({ ...form, idrol: 1 });

    if (data?.user?.idusuario) {
      registroEstudianteStore.setIdUsuario?.(data.user.idusuario);
    }

    successMsg.value = "Cuenta creada. Continúa con el siguiente paso.";
    router.replace({ name: "onb-nivel" });
  } catch (e) {
    mapBackendErrors(e);
    await focusFirstError();
  } finally {
    loading.value = false;
  }
}
</script>

<style lang="scss" scoped>
/* TODO TU CSS EXACTO, NO LO CAMBIÉ */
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
  max-width: 540px;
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
  margin-bottom: 0.6rem;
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
  margin: 0;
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
  margin-top: 0.1rem;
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

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.4rem;
  margin-bottom: 0.35rem;
}

.form-group {
  margin-bottom: 0.4rem;
  position: relative;
}

.input-wrapper {
  position: relative;
}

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

  input {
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

.floating-label {
  position: absolute;
  top: 0.3rem;
  left: 1rem;
  color: $accent;
  font-size: 0.75rem;
  font-weight: 600;
  transition: all 0.3s ease;
  pointer-events: none;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  user-select: none;
  z-index: 1;
  opacity: 0.9;

  &.active {
    color: $accent;
    opacity: 1;
  }
}

.field-hint {
  color: $neutral;
  font-size: 0.8rem;
  margin-top: 0.05rem;
  margin-left: 1rem;
  opacity: 0.8;
}

/* ---------- Botones ---------- */
.button-group {
  display: flex;
  gap: 0.7rem;
  margin-top: 0.9rem;
}

:deep(.back-button) {
  flex: 1;
  padding: 0.8rem !important;
  background: rgba(255, 255, 255, 0.05) !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  border-radius: 12px !important;
  color: $accent !important;
  font-size: 0.95rem !important;
  font-weight: 500 !important;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.1) !important;
    border-color: $accent !important;
    color: $primary !important;
    transform: translateY(-1px) !important;
  }
}

:deep(.submit-button) {
  flex: 2;
  padding: 0.9rem !important;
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

/* ---------- Responsive ---------- */
@media (max-width: 768px) {
  .register-container {
    margin: 0.6rem;
    padding: 1.6rem 1.3rem;
    max-width: 480px;
  }

  .register-title {
    font-size: 1.55rem;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 0.35rem;
  }

  .button-group {
    flex-direction: column;
    gap: 0.6rem;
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

  .form-group {
    margin-bottom: 0.75rem;
  }

  .button-group {
    margin-top: 1rem;
  }
}

/* ✅ Forzar rojo (tu CSS tapaba el borde rojo de Quasar) */
:deep(.custom-input.q-field--error .q-field__control) {
  border-color: rgba(244, 67, 54, 0.95) !important;
  box-shadow: 0 0 0 3px rgba(244, 67, 54, 0.18) !important;
}

:deep(.custom-input.q-field--error .q-field__bottom) {
  color: #ffbdbd !important;
}
</style>

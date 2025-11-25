<template>
  <q-page class="perfil-page q-pa-lg flex flex-center">
    <q-card class="perfil-card shadow-10 q-pa-lg">
      <!-- 🌈 Encabezado brillante -->
      <q-card-section class="text-center encabezado-card q-mb-md">
        <div
          class="text-h4 text-bold flex flex-center items-center justify-center encabezado-titulo"
        >
          <q-icon
            name="auto_awesome"
            class="q-mr-sm text-yellow-4"
            size="32px"
          />
          Completa tu perfil
        </div>
        <div class="text-subtitle2 text-white q-mt-xs">
          Agrega tus últimos datos para terminar tu registro
        </div>
      </q-card-section>

      <q-separator color="white" />

      <!-- 📸 Foto -->
      <q-card-section class="row items-center q-col-gutter-md q-mt-md">
        <div class="col-auto text-center">
          <q-avatar size="120px" class="avatar-brillante shadow-10">
            <template v-if="fotoUrl">
              <img :src="fotoUrl" alt="avatar" />
            </template>
            <template v-else>
              {{ iniciales }}
            </template>
          </q-avatar>

          <q-btn
            class="q-mt-sm full-width btn-foto"
            label="Subir foto"
            color="white"
            text-color="deep-purple-7"
            glossy
            size="sm"
            @click="pickFile"
          />
          <input
            ref="fileInput"
            type="file"
            class="hidden"
            accept="image/*"
            @change="uploadFoto"
          />
        </div>

        <!-- 📋 Datos básicos -->
        <div class="col">
          <q-input
            v-model="form.nombreusuario"
            label="Usuario"
            outlined
            dense
            readonly
            class="campo-perfil"
          />
          <q-input
            v-model="form.telefono"
            label="Teléfono"
            outlined
            dense
            readonly
            class="campo-perfil"
          />
          <q-input
            v-model="form.nivelacademico"
            label="Nivel Académico"
            outlined
            dense
            readonly
            class="campo-perfil"
          />
        </div>
      </q-card-section>

      <q-separator color="white" />

      <!-- 🎓 Categorías -->
      <q-card-section>
        <div class="text-subtitle2 text-white q-mb-sm text-bold">
          Intereses / Categorías
        </div>
        <div class="q-pa-sm bg-blur rounded-borders categorias-box">
          <q-chip
            v-for="cat in categoriasSeleccionadas"
            :key="cat"
            color="white"
            text-color="deep-purple-8"
            class="q-mr-sm q-mb-sm chip-luminoso"
          >
            {{ cat }}
          </q-chip>
          <div
            v-if="categoriasSeleccionadas.length === 0"
            class="text-grey-4 text-italic"
          >
            No seleccionaste categorías
          </div>
        </div>
      </q-card-section>

      <q-separator color="white" />

      <!-- 🌐 Datos extendidos -->
      <q-card-section>
        <q-input
          v-model="form.linkedin_url"
          label="LinkedIn"
          outlined
          dense
          class="campo-perfil"
        />
        <q-input
          v-model="form.github_url"
          label="GitHub"
          outlined
          dense
          class="campo-perfil"
        />
        <q-input
          v-model="form.web_url"
          label="Sitio Web"
          outlined
          dense
          class="campo-perfil"
        />
        <q-input
          v-model="form.bio"
          label="Biografía"
          type="textarea"
          outlined
          dense
          class="campo-perfil"
        />
      </q-card-section>

      <!-- 💾 Guardar -->
      <q-card-actions align="right">
        <q-btn
          label="Finalizar registro"
          color="white"
          text-color="deep-purple-7"
          glossy
          class="guardar-btn"
          :loading="loading"
          @click="saveProfile"
        />
      </q-card-actions>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { api } from "boot/axios";

const route = useRoute();
const router = useRouter();
const idusuario = route.query.idusuario;

const form = ref({
  idusuario,
  nombreusuario: "",
  telefono: "",
  nivelacademico: "",
  linkedin_url: "",
  github_url: "",
  web_url: "",
  bio: "",
});

const fotoUrl = ref(null);
const categoriasSeleccionadas = ref([]);
const loading = ref(false);

const iniciales = computed(() =>
  form.value.nombreusuario
    ? form.value.nombreusuario.charAt(0).toUpperCase()
    : "U"
);

const fileInput = ref(null);
function pickFile() {
  fileInput.value && fileInput.value.click();
}

async function uploadFoto(e) {
  const file = e.target.files[0];
  if (!file) return;
  const fd = new FormData();
  fd.append("idusuario", idusuario);
  fd.append("foto", file);
  try {
    const { data } = await api.post("/register/estudiante/foto", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    fotoUrl.value = data.user.foto_url;
  } catch (err) {
    console.error("❌ Error subiendo foto:", err);
  }
}

async function saveProfile() {
  loading.value = true;
  try {
    const payload = {
      idusuario: form.value.idusuario,
      linkedin_url: form.value.linkedin_url,
      github_url: form.value.github_url,
      web_url: form.value.web_url,
      bio: form.value.bio,
    };
    await api.post("/register/estudiante/profile", payload);
    router.replace({ name: "login" });
  } catch (err) {
    console.error("❌ Error guardando perfil:", err);
  } finally {
    loading.value = false;
  }
}

async function loadProfile() {
  try {
    const { data } = await api.get(`/register/estudiante/show/${idusuario}`);
    const u = data.user;
    form.value = {
      idusuario,
      nombreusuario: u.nombreusuario || "",
      telefono: u.telefono || "",
      nivelacademico: u.nivelacademico || "",
      linkedin_url: u.linkedin_url || "",
      github_url: u.github_url || "",
      web_url: u.web_url || "",
      bio: u.bio || "",
    };
    categoriasSeleccionadas.value = u.categorias.map((c) => c.nombre);
    fotoUrl.value = u.foto_url;
  } catch (err) {
    console.error("❌ Error cargando perfil:", err);
  }
}

onMounted(loadProfile);
</script>

<style scoped>
/* 🌌 Fondo general tipo docente, con figuras triangulares animadas */
.perfil-page {
  background: radial-gradient(circle at 20% 20%, #19193b, #111836 80%);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

/* Triángulos de luz que se mueven rápido por el fondo y brillan más */
.perfil-page::before,
.perfil-page::after {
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

.perfil-page::after {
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

/* 💙 Card tipo glass como la de docente */
.perfil-card {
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
.encabezado-card {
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
.avatar-brillante {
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

/* Inputs estilo docente */
.campo-perfil {
  margin-bottom: 0.4rem;
}

:deep(.campo-perfil .q-field__control) {
  background: rgba(255, 255, 255, 0.06) !important;
  border-radius: 12px !important;
  border: 1px solid rgba(255, 255, 255, 0.18) !important;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.45);
  transition: all 0.25s ease;
}

:deep(.campo-perfil .q-field--focused .q-field__control) {
  border-color: #ff6b6b !important;
  background: rgba(255, 255, 255, 0.12) !important;
  box-shadow: 0 0 18px rgba(255, 107, 107, 0.5);
}

:deep(.campo-perfil .q-field__label) {
  color: #ecf0f1 !important;
  font-weight: 600;
}

:deep(.campo-perfil .q-field__native),
:deep(.campo-perfil .q-field__input) {
  color: #ffffff !important;
  font-size: 1rem;
}

/* Box de categorías */
.categorias-box {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

/* 📚 Chips */
.chip-luminoso {
  background: linear-gradient(145deg, #ffffff, #ffe3e3) !important;
  color: #6a1b9a !important;
  box-shadow: 0 0 14px rgba(255, 200, 200, 0.7);
  font-weight: 600;
  transition: 0.25s;
}
.chip-luminoso:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 20px rgba(255, 200, 200, 0.9);
}

/* 💾 Botón final tipo CTA naranja */
.guardar-btn {
  font-weight: 700;
  font-size: 1rem;
  border-radius: 12px;
  padding: 10px 24px;
  color: #ffffff !important;
  background: linear-gradient(135deg, #ffb347, #ff8c1a) !important;
  box-shadow: 0 0 24px rgba(255, 140, 26, 0.7);
  transition: 0.25s;
}
.guardar-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 0 32px rgba(255, 140, 26, 0.95);
}

/* 🧩 Secciones internas */
.q-card-section {
  background: rgba(255, 255, 255, 0.02);
  border-radius: 14px;
  margin-bottom: 12px;
}
</style>

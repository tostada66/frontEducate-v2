// src/stores/RegistroProfesorStore.js
import { defineStore } from "pinia";

const STORAGE_KEY = "registroProfesorDraft";

function defaultCuenta() {
  return {
    idrol: null,
    nombres: "",
    apellidos: "",
    correo: "",
    nombreusuario: "",
    telefono: "",
    password: "",
    password_confirmation: "",
  };
}

function defaultPerfil() {
  return {
    // Datos obligatorios
    especialidad: "",
    bio: "",
    direccion: "",
    pais: "",
    // Datos opcionales
    empresa: "",
    cargo: "",
    fecha_inicio: "",
    fecha_fin: "",
    detalles: "",
    linkedin_url: "",
    github_url: "",
    web_url: "",
  };
}

function loadInitialState() {
  // Por si acaso en SSR
  if (typeof window === "undefined") {
    return {
      cuenta: defaultCuenta(),
      perfil: defaultPerfil(),
    };
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return {
      cuenta: defaultCuenta(),
      perfil: defaultPerfil(),
    };
  }

  try {
    const parsed = JSON.parse(raw);

    return {
      cuenta: {
        ...defaultCuenta(),
        ...(parsed.cuenta || {}),
      },
      perfil: {
        ...defaultPerfil(),
        ...(parsed.perfil || {}),
      },
    };
  } catch (e) {
    console.error("Error leyendo registroProfesorDraft:", e);
    return {
      cuenta: defaultCuenta(),
      perfil: defaultPerfil(),
    };
  }
}

function saveDraft(state) {
  if (typeof window === "undefined") return;

  const payload = {
    cuenta: { ...state.cuenta },
    perfil: { ...state.perfil },
  };

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export const useRegistroProfesorStore = defineStore("registroProfesor", {
  state: () => loadInitialState(),

  actions: {
    // 1) Guardar / actualizar datos de cuenta (primer paso)
    setCuenta(payload) {
      this.cuenta = {
        ...this.cuenta,
        ...payload,
      };
      saveDraft(this);
    },

    // 2) Guardar / actualizar datos del perfil docente (segundo paso)
    setPerfil(payload) {
      this.perfil = {
        ...this.perfil,
        ...payload,
      };
      saveDraft(this);
    },

    // 3) Limpiar todo el flujo de profesor
    reset() {
      this.cuenta = defaultCuenta();
      this.perfil = defaultPerfil();

      if (typeof window !== "undefined") {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    },
  },
});

// src/stores/RegistroEstudianteStore.js
import { defineStore } from "pinia";

const STORAGE_KEY = "registroEstudianteDraft";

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

function loadInitialState() {
  // Por si acaso en SSR
  if (typeof window === "undefined") {
    return {
      cuenta: defaultCuenta(),
      nivel: null,
      intereses: [],
      escuela: "",
      bio: "",
    };
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return {
      cuenta: defaultCuenta(),
      nivel: null,
      intereses: [],
      escuela: "",
      bio: "",
    };
  }

  try {
    const parsed = JSON.parse(raw);

    return {
      cuenta: {
        ...defaultCuenta(),
        // restauramos TODO lo que había, incluyendo password
        ...(parsed.cuenta || {}),
      },
      nivel: parsed.nivel || null,
      intereses: Array.isArray(parsed.intereses) ? parsed.intereses : [],
      // nuevos campos para estudiante
      escuela: parsed.escuela || "",
      bio: parsed.bio || "",
    };
  } catch (e) {
    console.error("Error leyendo registroEstudianteDraft:", e);
    return {
      cuenta: defaultCuenta(),
      nivel: null,
      intereses: [],
      escuela: "",
      bio: "",
    };
  }
}

function saveDraft(state) {
  if (typeof window === "undefined") return;

  const payload = {
    cuenta: { ...state.cuenta },
    nivel: state.nivel,
    intereses: state.intereses,
    escuela: state.escuela,
    bio: state.bio,
  };

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export const useRegistroEstudianteStore = defineStore("registroEstudiante", {
  state: () => loadInitialState(),

  actions: {
    // Guardar / actualizar datos de cuenta
    setCuenta(payload) {
      this.cuenta = {
        ...this.cuenta,
        ...payload,
      };
      saveDraft(this);
    },

    // Guardar nivel
    setNivel(nivel) {
      this.nivel = nivel;
      saveDraft(this);
    },

    // Guardar intereses (array de ids)
    setIntereses(ids) {
      this.intereses = Array.isArray(ids) ? [...ids] : [];
      saveDraft(this);
    },

    // Guardar escuela y bio del estudiante
    setEscuelaBio({ escuela, bio }) {
      this.escuela = escuela ?? "";
      this.bio = bio ?? "";
      saveDraft(this);
    },

    // Limpiar todo el flujo (cuando sales del onboarding o terminas)
    reset() {
      this.cuenta = defaultCuenta();
      this.nivel = null;
      this.intereses = [];
      this.escuela = "";
      this.bio = "";

      if (typeof window !== "undefined") {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    },
  },
});

// src/stores/RegistroEstudianteStore.js
import { defineStore } from "pinia";

const STORAGE_KEY = "registroEstudianteDraft";

function defaultCuenta() {
  return {
    idrol: 1,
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
  const base = {
    cuenta: defaultCuenta(),
    idusuario: null,
    nivel: null,
    intereses: [],
    escuela: "",
    bio: "",
  };

  if (typeof window === "undefined") return base;

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return base;

  try {
    const parsed = JSON.parse(raw);

    const restoredCuenta = {
      ...defaultCuenta(),
      ...(parsed.cuenta || {}),
      idrol: 1,
    };

    return {
      cuenta: restoredCuenta,
      idusuario: parsed.idusuario ?? null,
      nivel: parsed.nivel || null,
      intereses: Array.isArray(parsed.intereses) ? parsed.intereses : [],
      escuela: parsed.escuela || "",
      bio: parsed.bio || "",
    };
  } catch (e) {
    console.error("Error leyendo registroEstudianteDraft:", e);
    return base;
  }
}

function saveDraft(state) {
  if (typeof window === "undefined") return;

  const payload = {
    cuenta: { ...state.cuenta, idrol: 1 },
    idusuario: state.idusuario ?? null,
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
    setCuenta(payload) {
      this.cuenta = { ...this.cuenta, ...payload, idrol: 1 };
      saveDraft(this);
    },

    setIdUsuario(idusuario) {
      this.idusuario = idusuario ?? null;
      saveDraft(this);
    },

    setNivel(nivel) {
      this.nivel = nivel;
      saveDraft(this);
    },

    setIntereses(ids) {
      this.intereses = Array.isArray(ids) ? [...ids] : [];
      saveDraft(this);
    },

    setEscuelaBio({ escuela, bio }) {
      this.escuela = escuela ?? "";
      this.bio = bio ?? "";
      saveDraft(this);
    },

    reset() {
      this.cuenta = defaultCuenta();
      this.idusuario = null;
      this.nivel = null;
      this.intereses = [];
      this.escuela = "";
      this.bio = "";

      if (typeof window !== "undefined") {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    },

    clearDraftOnly() {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    },
  },
});

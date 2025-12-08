// src/stores/notification-store.js
import { defineStore } from "pinia";
import { api } from "boot/axios";

export const useNotificationStore = defineStore("notifications", {
  state: () => ({
    resumen: {}, // { solicitudes: 3, cursos: 1, pagos: 2, ... }
    lista: [], // últimas notificaciones para el panel
    loading: false,
  }),

  getters: {
    // total de no leídas (suma de todas las categorías)
    totalNoLeidas(state) {
      return Object.values(state.resumen).reduce((acc, val) => acc + val, 0);
    },
  },

  actions: {
    // 🔄 Cargar resumen (para badges y campanita)
    async fetchResumen() {
      try {
        const { data } = await api.get("/notificaciones/resumen");
        this.resumen = data || {};
      } catch (err) {
        console.error("Error cargando resumen notificaciones", err);
      }
    },

    // 📥 Cargar lista de notificaciones (pantalla Mis notificaciones)
    async fetchLista() {
      this.loading = true;
      try {
        const { data } = await api.get("/notificaciones");
        this.lista = data || [];
      } catch (err) {
        console.error("Error cargando lista de notificaciones", err);
      } finally {
        this.loading = false;
      }
    },

    // ✅ Marcar TODAS como leídas
    async marcarTodasLeidas() {
      try {
        await api.post("/notificaciones/leidas");
        // recargar resumen y lista para que el numerito y la pantalla se actualicen
        await Promise.all([this.fetchResumen(), this.fetchLista()]);
      } catch (err) {
        console.error("Error marcando notificaciones como leídas", err);
      }
    },

    // ✅ Marcar algunas por id
    async marcarLeidasPorIds(ids = []) {
      try {
        await api.post("/notificaciones/leidas", { ids });
        await Promise.all([this.fetchResumen(), this.fetchLista()]);
      } catch (err) {
        console.error(
          "Error marcando notificaciones específicas como leídas",
          err
        );
      }
    },

    // ✅ Marcar como leídas todas las notificaciones de ciertas categorías
    async marcarLeidasPorCategorias(categorias = []) {
      try {
        if (!Array.isArray(categorias) || categorias.length === 0) return;

        // Nos aseguramos de tener la lista cargada
        if (!this.lista.length) {
          await this.fetchLista();
        }

        const cats = new Set(
          categorias.map((c) => String(c).toLowerCase().trim())
        );

        const ids = this.lista
          .filter((n) => {
            if (n.leido_en) return false;
            const cat = n.categoria
              ? String(n.categoria).toLowerCase().trim()
              : "";
            return cats.has(cat);
          })
          .map((n) => n.idnotificacion);

        if (!ids.length) return;

        await this.marcarLeidasPorIds(ids);
      } catch (err) {
        console.error("Error marcando notificaciones por categorías", err);
      }
    },

    // 🧹 Limpiar store (para usar en logout)
    resetStore() {
      this.resumen = {};
      this.lista = [];
      this.loading = false;
    },
  },
});

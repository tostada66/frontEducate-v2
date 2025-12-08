<template>
  <q-page class="q-pa-md noti-page">
    <div class="noti-container q-mx-auto">
      <q-card flat bordered class="q-pa-md shadow-2 noti-card">
        <!-- ENCABEZADO -->
        <q-card-section class="row items-center justify-between q-pb-sm">
          <div>
            <div class="row items-center">
              <q-icon
                name="notifications"
                class="q-mr-sm text-cyan-3"
                size="28px"
              />
              <div class="text-h6 text-weight-bold text-cyan-2">
                Mis notificaciones
              </div>
            </div>
            <div class="text-caption text-grey-5 q-mt-xs">
              Revisa los cambios importantes sobre cursos, ofertas y pagos.
            </div>
          </div>

          <q-btn
            v-if="notiStore.totalNoLeidas > 0 && !notiStore.loading"
            dense
            outline
            color="cyan-4"
            icon="done_all"
            label="Marcar todas como leídas"
            class="q-ml-md"
            @click="marcarTodas"
          />
        </q-card-section>

        <!-- FILTROS -->
        <q-card-section class="q-pt-xs q-pb-sm">
          <div class="row items-center q-gutter-sm">
            <q-chip
              clickable
              dense
              icon="all_inbox"
              :selected="filtro === 'todas'"
              :color="filtro === 'todas' ? 'cyan-4' : 'grey-7'"
              text-color="white"
              @click="filtro = 'todas'"
            >
              Todas
              <q-badge
                v-if="notiStore.lista?.length"
                class="q-ml-xs"
                color="white"
                text-color="cyan-8"
                :label="notiStore.lista.length"
              />
            </q-chip>

            <q-chip
              clickable
              dense
              icon="mark_email_unread"
              :selected="filtro === 'no_leidas'"
              :color="filtro === 'no_leidas' ? 'indigo-4' : 'grey-7'"
              text-color="white"
              @click="filtro = 'no_leidas'"
            >
              No leídas
              <q-badge
                class="q-ml-xs"
                color="white"
                text-color="indigo-9"
                :label="notiStore.totalNoLeidas"
              />
            </q-chip>

            <q-chip
              clickable
              dense
              icon="drafts"
              :selected="filtro === 'leidas'"
              :color="filtro === 'leidas' ? 'green-4' : 'grey-7'"
              text-color="white"
              @click="filtro = 'leidas'"
            >
              Leídas
              <q-badge
                v-if="notiStore.lista?.length"
                class="q-ml-xs"
                color="white"
                text-color="green-9"
                :label="
                  (notiStore.lista.length || 0) - (notiStore.totalNoLeidas || 0)
                "
              />
            </q-chip>
          </div>
        </q-card-section>

        <q-separator dark />

        <!-- LISTA -->
        <q-card-section class="q-pa-none">
          <q-list separator class="noti-list">
            <!-- LOADING -->
            <q-item v-if="notiStore.loading">
              <q-item-section>
                <div class="row items-center justify-center q-my-lg">
                  <q-spinner size="32px" />
                </div>
              </q-item-section>
            </q-item>

            <!-- ITEMS -->
            <q-item
              v-for="n in notificacionesFiltradas"
              :key="n.idnotificacion"
              clickable
              class="noti-item"
              :class="!n.leido_en ? 'noti-item-unread' : 'noti-item-read'"
              @click="irANotificacion(n)"
            >
              <q-item-section avatar top>
                <div class="noti-icon-wrapper">
                  <q-icon
                    :name="
                      !n.leido_en
                        ? 'notifications_active'
                        : 'notifications_none'
                    "
                    :class="!n.leido_en ? 'text-cyan-3' : 'text-grey-6'"
                    size="26px"
                  />
                </div>
              </q-item-section>

              <q-item-section>
                <div class="row items-center justify-between q-mb-xs">
                  <div
                    class="noti-title"
                    :class="!n.leido_en ? 'text-weight-bold' : ''"
                  >
                    {{ n.titulo || "Notificación" }}
                  </div>

                  <div class="row items-center q-gutter-xs">
                    <q-chip
                      v-if="n.categoria"
                      dense
                      size="sm"
                      outline
                      color="cyan-4"
                      text-color="cyan-1"
                    >
                      {{ n.categoria }}
                    </q-chip>

                    <q-badge
                      v-if="!n.leido_en"
                      color="deep-purple-4"
                      label="Nueva"
                      align="middle"
                    />
                  </div>
                </div>

                <div class="noti-message">
                  {{ n.mensaje }}
                </div>

                <div
                  class="noti-footer row items-center justify-between q-mt-xs"
                >
                  <div class="noti-date">
                    {{ formatFecha(n.created_at) }}
                  </div>
                  <div v-if="n.url" class="noti-link">
                    Ver detalle
                    <q-icon name="chevron_right" size="16px" />
                  </div>
                </div>
              </q-item-section>
            </q-item>

            <!-- SIN DATA -->
            <div
              v-if="!notiStore.loading && !notificacionesFiltradas.length"
              class="q-pa-xl text-center text-grey-5 empty-state"
            >
              <q-icon name="notifications_off" size="40px" class="q-mb-sm" />
              <div class="text-subtitle2 q-mb-xs">
                No hay notificaciones por ahora
              </div>
              <div class="text-caption">
                Cuando haya novedades sobre cursos, ofertas o pagos aparecerán
                aquí.
              </div>
            </div>
          </q-list>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useNotificationStore } from "src/stores/notification-store";

const router = useRouter();
const notiStore = useNotificationStore();

const filtro = ref("todas"); // 'todas' | 'no_leidas' | 'leidas'

const notificacionesFiltradas = computed(() => {
  if (!notiStore.lista) return [];
  if (filtro.value === "no_leidas") {
    return notiStore.lista.filter((n) => !n.leido_en);
  }
  if (filtro.value === "leidas") {
    return notiStore.lista.filter((n) => !!n.leido_en);
  }
  return notiStore.lista;
});

function formatFecha(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  return d.toLocaleString();
}

async function marcarTodas() {
  await notiStore.marcarTodasLeidas();
}

async function irANotificacion(n) {
  if (!n.leido_en) {
    await notiStore.marcarLeidasPorIds([n.idnotificacion]);
  }
  if (n.url) {
    router.push(n.url);
  }
}

onMounted(async () => {
  await Promise.all([notiStore.fetchLista(), notiStore.fetchResumen()]);
});
</script>

<style scoped>
.noti-page {
  background: transparent;
  color: #e3f2fd;
}

.noti-container {
  max-width: 1100px;
}

/* Card principal */
.noti-card {
  background: radial-gradient(
    circle at 0 0,
    #071426 0%,
    #050816 40%,
    #02030a 100%
  );
  border-radius: 18px;
  border: 1px solid rgba(0, 188, 212, 0.35);
  box-shadow: 0 0 22px rgba(0, 120, 255, 0.5);
  color: #e3f2fd;
}

/* Lista */
.noti-list {
  background: transparent;
}

/* Ítems */
.noti-item {
  background: transparent;
  transition: all 0.18s ease;
  border-left: 3px solid transparent;
}

.noti-item-unread {
  background: rgba(0, 188, 212, 0.06);
  border-left-color: #00e5ff;
}

.noti-item-read:hover,
.noti-item-unread:hover {
  background: rgba(0, 120, 255, 0.08);
  box-shadow: inset 0 0 12px rgba(0, 255, 200, 0.15);
}

.noti-icon-wrapper {
  width: 36px;
  height: 36px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle, rgba(0, 188, 212, 0.3), transparent 70%);
}

/* Textos */
.noti-title {
  font-size: 0.96rem;
  color: #e1f5fe;
}

.noti-message {
  font-size: 0.85rem;
  color: #cfd8dc;
}

.noti-date {
  font-size: 0.75rem;
  color: #90a4ae;
}

.noti-link {
  font-size: 0.78rem;
  color: #80deea;
  display: flex;
  align-items: center;
  cursor: pointer;
}

.noti-link:hover {
  text-decoration: underline;
}

/* Empty state */
.empty-state {
  min-height: 180px;
}

/* Responsive pequeño */
@media (max-width: 768px) {
  .noti-container {
    max-width: 100%;
  }

  .noti-card {
    padding-inline: 10px;
  }

  .noti-title {
    font-size: 0.9rem;
  }
}
</style>

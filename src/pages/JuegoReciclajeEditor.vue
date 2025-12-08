<template>
  <q-page class="reciclaje-page q-pa-md">
    <!-- 🎨 Fondo animado -->
    <div class="bubble-bg">
      <div class="bubble bubble-1"></div>
      <div class="bubble bubble-2"></div>
      <div class="bubble bubble-3"></div>
      <div class="bubble bubble-4"></div>
    </div>
    <div class="wave-bg">
      <div class="wave"></div>
    </div>

    <!-- 🧩 Contenedor principal -->
    <div class="reciclaje-container q-mx-auto">
      <!-- 🟢 Portada del juego -->
      <q-card flat class="card-encabezado q-mb-lg">
        <q-card-section>
          <JuegoEncabezado
            ref="encabezadoRef"
            tituloDefault="Juego de Operaciones"
            colorFondo="green-10"
            @update:form="encabezadoData = $event"
          />
        </q-card-section>
      </q-card>

      <!-- ✏️ Operaciones del juego -->
      <q-card flat class="card-items q-mb-lg">
        <q-card-section>
          <div class="row items-center q-mb-md header-items">
            <div class="text-h6 text-weight-bold flex items-center">
              <q-icon name="calculate" size="28px" class="q-mr-sm icon-main" />
              Operaciones matemáticas
            </div>

            <q-space />

            <q-btn
              class="btn-main"
              icon="add_circle"
              label="Nueva ficha"
              @click="agregarItem"
            />
          </div>

          <div
            v-if="items.length === 0"
            class="text-neutral text-center q-pa-md"
          >
            No hay fichas registradas. Añade una nueva para comenzar.
          </div>

          <!-- 🔁 Lista de fichas -->
          <div
            v-for="(item, index) in items"
            :key="item.iditem || index"
            class="item-card q-pa-md q-mb-md"
          >
            <div class="row items-center justify-between q-mb-sm">
              <div class="text-subtitle2 text-weight-medium">
                ✏️ Ficha {{ index + 1 }}
              </div>
              <q-btn
                flat
                round
                dense
                class="icon-btn danger"
                icon="delete_forever"
                @click="eliminarItem(item, index)"
              >
                <q-tooltip>Eliminar ficha</q-tooltip>
              </q-btn>
            </div>

            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-6">
                <q-select
                  v-model="item.tipo"
                  :options="categorias"
                  label="Tipo de operación"
                  dense
                  emit-value
                  map-options
                  class="custom-input"
                />
              </div>

              <div class="col-12 col-md-6">
                <q-file
                  v-model="item.__file"
                  accept="image/*"
                  label="Imagen de la ficha (operación)"
                  dense
                  @update:model-value="(file) => onFileChange(file, item)"
                  class="custom-input"
                >
                  <template #prepend>
                    <q-icon name="image" class="icon-main" />
                  </template>
                </q-file>

                <div v-if="item.imagen_url" class="text-center q-mt-sm">
                  <q-img
                    :src="item.imagen_url"
                    style="width: 110px; height: 110px; border-radius: 10px"
                    spinner-color="primary"
                  />
                </div>
              </div>
            </div>
          </div>
        </q-card-section>
      </q-card>

      <!-- 💾 Botones inferiores -->
      <div class="row justify-center q-gutter-sm q-mt-md">
        <q-btn
          class="btn-main"
          icon="save"
          label="Guardar juego"
          :loading="guardando"
          @click="guardarJuego"
        />
        <q-btn
          class="btn-ghost"
          icon="arrow_back"
          label="Volver"
          @click="volverJuegos"
        />
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { api } from "boot/axios";
import JuegoEncabezado from "components/JuegoEncabezado.vue";

const $q = useQuasar();
const route = useRoute();
const router = useRouter();

const idcurso = route.params.idcurso;
const idunidad = route.params.idunidad;
const idcursojuego = route.params.idcursojuego;

const encabezadoRef = ref(null);
const encabezadoData = ref({});
const items = ref([]);
const guardando = ref(false);

// 🧮 Categorías matemáticas
const categorias = [
  { label: "Suma", value: "suma" },
  { label: "Resta", value: "resta" },
  { label: "Multiplicación", value: "multiplicacion" },
  { label: "División", value: "division" },
  { label: "Fracción", value: "fraccion" },
  { label: "Potencia", value: "potencia" },
];

// 📦 Cargar fichas existentes
async function cargarItems() {
  try {
    const { data } = await api.get(`/curso-juego/${idcursojuego}/reciclaje`);
    items.value = (data.data || []).map((i) => ({
      iditem: i.iditem,
      tipo: i.tipo,
      imagen_url: i.imagen_url ?? (i.imagen ? i.imagen : null),
      __file: null,
    }));
  } catch (e) {
    console.warn("⚠️ No se pudieron cargar las fichas:", e);
  }
}

// ➕ Agregar ficha
function agregarItem() {
  items.value.push({
    tipo: "",
    imagen_url: null,
    __file: null,
  });
}

// ❌ Eliminar ficha
function eliminarItem(item, index) {
  if (!item.iditem) {
    items.value.splice(index, 1);
    return;
  }

  $q.dialog({
    title: "Eliminar ficha",
    message: "¿Seguro que deseas eliminar esta ficha?",
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await api.delete(`/curso-juego/reciclaje/${item.iditem}`);
      items.value.splice(index, 1);
      $q.notify({
        type: "positive",
        message: "Ficha eliminada correctamente",
      });
    } catch (e) {
      $q.notify({
        type: "negative",
        message: "Error al eliminar la ficha",
      });
    }
  });
}

// 🖼️ Cargar imagen local (preview)
function onFileChange(file, item) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    item.imagen_url = e.target.result;
  };
  reader.readAsDataURL(file);
}

// 💾 Guardar encabezado y fichas
async function guardarJuego() {
  try {
    guardando.value = true;

    // 🟢 Guardar encabezado del curso-juego
    const form = encabezadoRef.value?.form || encabezadoData.value;
    const fd = new FormData();
    fd.append("nombre_tema", form.nombre_tema || "");
    fd.append("nivel", form.nivel || 1);
    fd.append("activo", form.activo ? 1 : 0);
    if (form.imagenFile) fd.append("imagen", form.imagenFile);

    await api.post(`/curso-juego/${idcursojuego}?_method=PUT`, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    // ✏️ Guardar fichas
    for (const i of items.value) {
      if (i.iditem) {
        await api.put(`/curso-juego/reciclaje/${i.iditem}`, {
          // nombre lo dejamos null / sin enviar
          tipo: i.tipo,
          imagen: i.imagen_url,
        });
      } else {
        await api.post(`/curso-juego/${idcursojuego}/reciclaje`, {
          items: [
            {
              // nombre null
              tipo: i.tipo,
              imagen: i.imagen_url,
            },
          ],
        });
      }
    }

    $q.notify({
      type: "positive",
      message: "Juego de operaciones guardado correctamente.",
    });

    router.push({ name: "juegos-unidad", params: { idcurso, idunidad } });
  } catch (e) {
    console.error("❌ Error al guardar:", e);
    $q.notify({
      type: "negative",
      message: "Error al guardar el juego.",
    });
  } finally {
    guardando.value = false;
  }
}

// 🔙 Volver
function volverJuegos() {
  router.push({ name: "juegos-unidad", params: { idcurso, idunidad } });
}

onMounted(cargarItems);
</script>

<style lang="scss" scoped>
// 🎨 Variables de colores (mismas que registro)
$primary: #b83a2d;
$accent: #ff6b6b;
$secondary: #ecf0f1;
$neutral: #7f8c8d;
$bg-dark: #111836;
$bg-card: #19193b;
$warning: #f39c12;

/* ---------- Página y fondo ---------- */
.reciclaje-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  background: $bg-dark;
  position: relative;
  overflow-x: hidden;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

/* ---------- Fondo burbujas ---------- */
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
  opacity: 0.22;
  animation: bubbleFloat 22s infinite ease-in-out;

  &.bubble-1 {
    width: 140px;
    height: 140px;
    background: radial-gradient(circle, $accent, $primary);
    left: 10%;
    animation-delay: 0s;
  }

  &.bubble-2 {
    width: 110px;
    height: 110px;
    background: radial-gradient(circle, $warning, $accent);
    left: 80%;
    animation-delay: 4s;
  }

  &.bubble-3 {
    width: 260px;
    height: 260px;
    background: radial-gradient(circle, $primary, $bg-card);
    left: 60%;
    animation-delay: 8s;
  }

  &.bubble-4 {
    width: 90px;
    height: 90px;
    background: radial-gradient(circle, $accent, transparent);
    left: 30%;
    animation-delay: 12s;
  }
}

@keyframes bubbleFloat {
  0% {
    transform: translate(-20px, 110vh) scale(0.4);
    opacity: 0;
  }
  20% {
    transform: translate(10px, 70vh) scale(0.9);
    opacity: 0.3;
  }
  50% {
    transform: translate(25px, 30vh) scale(1.2);
    opacity: 0.35;
  }
  80% {
    transform: translate(-10px, -5vh) scale(1.3);
    opacity: 0.25;
  }
  100% {
    transform: translate(-40px, -30vh) scale(1.4);
    opacity: 0;
  }
}

/* ---------- Ondas ---------- */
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
  animation: wave 18s ease-in-out infinite;
}

@keyframes wave {
  0%,
  100% {
    transform: translateX(-50%) rotate(0deg);
  }
  50% {
    transform: translateX(-45%) rotate(180deg);
  }
}

/* ---------- Contenedor ---------- */
.reciclaje-container {
  width: 100%;
  max-width: 1100px;
  padding: 1.5rem 0.75rem 2rem;
  position: relative;
  z-index: 2;
  color: $secondary;
}

/* ---------- Cards ---------- */
.card-encabezado,
.card-items {
  background: rgba(25, 25, 59, 0.75);
  backdrop-filter: blur(20px);
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 25px 45px rgba(0, 0, 0, 0.35);
}

/* 🔧 Forzar que el card interno de JuegoEncabezado no sea blanco */
.card-encabezado :deep(.q-card) {
  background: transparent !important;
  box-shadow: none !important;
  border: none !important;
}

/* 🎯 Estilo de inputs dentro de Portada del Juego (igual a custom-input) */
.card-encabezado :deep(.q-field__control) {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(10px);
}

.card-encabezado :deep(.q-field__native) {
  color: $secondary;
}

.card-encabezado :deep(.q-field__label) {
  color: $neutral;
}

.card-encabezado :deep(.q-field.q-field--focused .q-field__control) {
  border-color: $accent;
  box-shadow: 0 0 0 3px rgba(255, 107, 107, 0.15);
}

/* 🔠 Título "Portada del Juego" y textos principales en blanco */
.card-encabezado :deep(.text-primary) {
  color: #ffffff !important;
}

/* 🔘 Label del toggle "Activo" en blanco */
.card-encabezado :deep(.q-toggle__label) {
  color: $secondary !important;
}

/* ---------- Ítems / fichas ---------- */
.header-items {
  color: $secondary;
}

.icon-main {
  color: $accent;
}

.item-card {
  background: rgba(20, 20, 55, 0.96);
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.4);
}

/* ---------- Inputs (fichas) ---------- */
.custom-input {
  :deep(.q-field__control) {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.22);
    backdrop-filter: blur(10px);
  }

  :deep(.q-field__native) {
    color: $secondary;
  }

  :deep(.q-field__label) {
    color: $neutral;
  }

  &.q-field--focused :deep(.q-field__control) {
    border-color: $accent;
    box-shadow: 0 0 0 3px rgba(255, 107, 107, 0.15);
  }
}

/* ---------- Botones ---------- */
:deep(.btn-main) {
  padding: 0.6rem 1.4rem !important;
  background: linear-gradient(135deg, $primary, $accent) !important;
  border-radius: 999px !important;
  border: none !important;
  color: #fff !important;
  font-weight: 600 !important;
  text-transform: none !important;
  box-shadow: 0 10px 25px rgba(184, 58, 45, 0.45) !important;
  transition: all 0.3s ease !important;

  &:hover {
    transform: translateY(-1px) !important;
    box-shadow: 0 15px 35px rgba(184, 58, 45, 0.6) !important;
  }
}

:deep(.btn-ghost) {
  padding: 0.6rem 1.3rem !important;
  border-radius: 999px !important;
  background: rgba(255, 255, 255, 0.05) !important;
  border: 1px solid rgba(255, 255, 255, 0.22) !important;
  color: $accent !important;
  font-weight: 500 !important;
  text-transform: none !important;
  transition: all 0.3s ease !important;

  &:hover {
    background: rgba(255, 255, 255, 0.1) !important;
    border-color: $accent !important;
    color: $primary !important;
  }
}

/* Icon buttons */
:deep(.icon-btn) {
  &.danger {
    color: #e74c3c !important;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.08) !important;
  }
}

/* ---------- Responsive ---------- */
@media (max-width: 768px) {
  .reciclaje-container {
    padding: 1.2rem 0.4rem 1.6rem;
  }

  .header-items {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.6rem;
  }

  .header-items .q-btn {
    width: 100%;
  }

  .item-card {
    padding: 0.9rem;
  }
}

@media (max-width: 480px) {
  .reciclaje-container {
    padding-top: 1rem;
  }
}
</style>

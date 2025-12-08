<template>
  <q-page class="exam-page">
    <!-- 🔵 Fondo animado -->
    <div class="bubble-bg">
      <div class="bubble bubble-1" />
      <div class="bubble bubble-2" />
      <div class="bubble bubble-3" />
      <div class="bubble bubble-4" />
    </div>
    <div class="wave-bg">
      <div class="wave" />
    </div>

    <!-- 🔹 Contenedor principal -->
    <div class="exam-container">
      <!-- 🧩 Encabezado -->
      <div class="row items-center justify-between q-mb-md header-row">
        <div class="header-title flex items-center">
          <q-icon name="quiz" class="q-mr-sm" />
          {{ isEditMode ? "Editar examen" : "Crear examen para la unidad" }}
        </div>

        <q-btn
          class="back-button"
          icon="arrow_back"
          label="Volver a unidades"
          @click="goBack"
        />
      </div>

      <!-- FORMULARIO -->
      <q-form @submit="guardarExamen" class="q-gutter-md">
        <!-- 🔹 Información general -->
        <q-card class="exam-card q-pa-md">
          <div class="section-title q-mb-sm flex items-center">
            <q-icon name="description" class="q-mr-sm" />
            Información general
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-input
                v-model="examen.titulo"
                label="Título del examen"
                outlined
                dense
                required
                class="custom-input"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-input
                v-model.number="examen.minimo_aprobacion"
                type="number"
                label="% mínimo para aprobar"
                outlined
                dense
                min="0"
                max="100"
                class="custom-input"
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="examen.descripcion"
                type="textarea"
                label="Descripción"
                outlined
                dense
                autogrow
                class="custom-input"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md q-mt-sm">
            <div class="col-12 col-md-6">
              <q-input
                v-model.number="examen.vidas"
                type="number"
                label="Número de vidas"
                outlined
                dense
                min="1"
                class="custom-input"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-input
                v-model.number="examen.duracion_segundos"
                type="number"
                label="Duración total (segundos)"
                outlined
                dense
                readonly
                disable
                color="grey-7"
                class="custom-input disabled-input"
                :hint="`Se calcula automáticamente (${(
                  examen.duracion_segundos / 60
                ).toFixed(1)} min aprox.)`"
              >
                <template #append>
                  <q-icon name="timer" color="primary" />
                </template>
              </q-input>
            </div>
          </div>
        </q-card>

        <!-- 🔹 Preguntas -->
        <q-card class="exam-card q-pa-md q-mt-md">
          <div class="row items-center justify-between q-mb-sm">
            <div class="section-title flex items-center">
              <q-icon name="help_center" class="q-mr-sm" />
              Preguntas del examen
            </div>
            <q-btn
              class="btn-main"
              icon="add"
              label="Agregar pregunta"
              @click="agregarPregunta"
            />
          </div>

          <q-list bordered separator class="preguntas-list">
            <q-expansion-item
              v-for="(pregunta, index) in examen.preguntas"
              :key="index"
              expand-separator
              switch-toggle-side
              :label="`Pregunta ${index + 1}`"
              :caption="pregunta.texto || 'Sin texto aún...'"
              class="pregunta-item"
            >
              <div class="q-pa-sm">
                <q-input
                  v-model="pregunta.texto"
                  label="Texto de la pregunta"
                  outlined
                  dense
                  class="custom-input q-mb-sm"
                />

                <div class="row q-col-gutter-md">
                  <div class="col-12 col-md-6">
                    <q-input
                      v-model.number="pregunta.tiempo_segundos"
                      type="number"
                      label="Tiempo (segundos)"
                      outlined
                      dense
                      min="5"
                      class="custom-input"
                      @update:model-value="recalcularDuracion"
                    />
                  </div>
                  <div class="col-12 col-md-6">
                    <q-input
                      v-model.number="pregunta.puntos"
                      type="number"
                      label="Puntos"
                      outlined
                      dense
                      min="1"
                      class="custom-input"
                    />
                  </div>
                </div>

                <!-- Respuestas -->
                <div class="q-mt-sm">
                  <div class="text-bold text-neutral q-mb-xs">
                    Opciones de respuesta:
                  </div>

                  <div
                    v-for="(respuesta, ri) in pregunta.respuestas"
                    :key="ri"
                    class="row items-center q-mb-xs"
                  >
                    <div class="col-auto text-center q-pr-sm">
                      <q-radio
                        v-model="pregunta.respuesta_correcta"
                        :val="ri"
                        color="green"
                        size="sm"
                      />
                    </div>
                    <div class="col">
                      <q-input
                        v-model="respuesta.texto"
                        dense
                        outlined
                        placeholder="Texto de la respuesta"
                        class="custom-input"
                      />
                    </div>
                    <div class="col-auto">
                      <q-btn
                        dense
                        flat
                        round
                        class="icon-btn danger"
                        icon="delete"
                        @click="eliminarRespuesta(index, ri)"
                      />
                    </div>
                  </div>

                  <q-btn
                    flat
                    dense
                    icon="add_circle"
                    label="Agregar respuesta"
                    class="text-accent q-mt-xs"
                    @click="agregarRespuesta(index)"
                  />
                </div>

                <!-- Botones bajo cada bloque -->
                <div class="q-mt-md row justify-between">
                  <q-btn
                    flat
                    class="text-negative"
                    icon="delete"
                    label="Eliminar pregunta"
                    @click="eliminarPregunta(index)"
                  />
                  <q-btn
                    flat
                    icon="add"
                    class="text-accent"
                    label="Agregar nueva pregunta debajo"
                    @click="agregarPregunta(index + 1)"
                  />
                </div>
              </div>
            </q-expansion-item>
          </q-list>
        </q-card>

        <!-- 🔹 Botones finales -->
        <div class="row justify-between q-mt-md botones-finales">
          <q-btn
            v-if="isEditMode"
            class="btn-delete"
            icon="delete"
            label="Eliminar examen"
            @click="eliminarExamen"
          />

          <q-btn
            type="submit"
            class="btn-main"
            :label="
              isEditMode ? 'Actualizar examen' : 'Guardar examen completo'
            "
          />
        </div>
      </q-form>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useQuasar } from "quasar";
import { api } from "boot/axios";
import { useRoute, useRouter } from "vue-router";

const $q = useQuasar();
const route = useRoute();
const router = useRouter();

const examen = ref({
  idunidad: Number(route.params.idunidad) || null,
  titulo: "",
  descripcion: "",
  duracion_segundos: 0,
  vidas: 3,
  minimo_aprobacion: 70,
  preguntas: [],
});

const isEditMode = ref(!!route.params.idexamen);

// ➕ Agregar / eliminar preguntas y respuestas
function agregarPregunta(pos = null) {
  const nueva = {
    texto: "",
    tiempo_segundos: 20,
    puntos: 10,
    respuestas: [],
    respuesta_correcta: null,
  };
  if (pos !== null) examen.value.preguntas.splice(pos, 0, nueva);
  else examen.value.preguntas.push(nueva);
  recalcularDuracion();
}
function eliminarPregunta(index) {
  examen.value.preguntas.splice(index, 1);
  recalcularDuracion();
}
function agregarRespuesta(idx) {
  examen.value.preguntas[idx].respuestas.push({ texto: "" });
}
function eliminarRespuesta(idx, ri) {
  examen.value.preguntas[idx].respuestas.splice(ri, 1);
}

// 🧮 Recalcular duración
function recalcularDuracion() {
  examen.value.duracion_segundos = examen.value.preguntas.reduce(
    (acc, p) => acc + (Number(p.tiempo_segundos) || 0),
    0
  );
}

// 💾 Guardar examen
async function guardarExamen() {
  try {
    recalcularDuracion();
    const payload = examen.value;

    if (isEditMode.value) {
      await api.put(`/examenes/${route.params.idexamen}`, payload);
      $q.notify({
        type: "positive",
        message: "✅ Examen actualizado correctamente",
      });
    } else {
      await api.post("/examenes", payload);
      $q.notify({
        type: "positive",
        message: "✅ Examen creado correctamente",
      });
    }

    router.push({
      name: "unidades-list",
      params: { idcurso: route.params.idcurso },
    });
  } catch (err) {
    console.error("❌ Error guardando examen:", err);
    $q.notify({ type: "negative", message: "Error al guardar el examen" });
  }
}

// 🗑️ Eliminar examen
async function eliminarExamen() {
  $q.dialog({
    title: "Confirmar",
    message: "¿Eliminar este examen permanentemente?",
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await api.delete(`/examenes/${route.params.idexamen}`);
      $q.notify({
        type: "positive",
        message: "🗑️ Examen eliminado correctamente",
      });
      router.push({
        name: "unidades-list",
        params: { idcurso: route.params.idcurso },
      });
    } catch (err) {
      console.error("❌ Error eliminando examen:", err);
      $q.notify({ type: "negative", message: "Error eliminando examen" });
    }
  });
}

// 🔁 Cargar datos si está en modo edición
async function loadExamen() {
  if (!isEditMode.value) return;
  try {
    const { data } = await api.get(`/examenes/${route.params.idexamen}`);
    examen.value = {
      ...data,
      preguntas: data.preguntas.map((p) => ({
        ...p,
        respuesta_correcta: p.respuestas.findIndex((r) => r.es_correcta),
      })),
    };
    recalcularDuracion();
  } catch (err) {
    console.error("❌ Error cargando examen:", err);
    $q.notify({ type: "negative", message: "Error cargando examen existente" });
  }
}

// 🔙 Volver
function goBack() {
  router.push({
    name: "unidades-list",
    params: { idcurso: route.params.idcurso },
  });
}

onMounted(loadExamen);
</script>

<style lang="scss" scoped>
// 🎨 Paleta (misma del resto)
$primary: #b83a2d;
$accent: #ff6b6b;
$secondary: #ecf0f1;
$neutral: #7f8c8d;
$bg-dark: #111836;
$bg-card: #19193b;

/* ---------- Página y fondo ---------- */
.exam-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  background: $bg-dark;
  position: relative;
  overflow-x: hidden;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

.exam-container {
  width: 100%;
  max-width: 1100px;
  padding: 1.5rem 0.75rem 2rem;
  position: relative;
  z-index: 2;
  color: $secondary;
}

/* ---------- Burbujas ---------- */
.bubble-bg {
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}

.bubble {
  position: absolute;
  border-radius: 50%;
  opacity: 0.22;
  animation: bubbleFloat 18s infinite ease-in-out;

  &.bubble-1 {
    width: 150px;
    height: 150px;
    background: radial-gradient(circle, $accent, $primary);
    left: 8%;
    top: 10%;
  }

  &.bubble-2 {
    width: 110px;
    height: 110px;
    background: radial-gradient(circle, #f39c12, $accent);
    left: 78%;
    top: 18%;
  }

  &.bubble-3 {
    width: 280px;
    height: 280px;
    background: radial-gradient(circle, $primary, $bg-card);
    left: 60%;
    bottom: -5%;
  }

  &.bubble-4 {
    width: 90px;
    height: 90px;
    background: radial-gradient(circle, $accent, transparent);
    left: 30%;
    bottom: 10%;
  }
}

@keyframes bubbleFloat {
  0%,
  100% {
    transform: translateY(100vh) scale(0.8) rotate(0deg);
    opacity: 0;
  }
  20% {
    opacity: 0.35;
  }
  50% {
    transform: translateY(0) scale(1);
    opacity: 0.45;
  }
  80% {
    opacity: 0.25;
  }
  100% {
    transform: translateY(-25vh) scale(1.1) rotate(360deg);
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
  background: linear-gradient(180deg, transparent, rgba(255, 107, 107, 0.08));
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
    rgba(184, 58, 45, 0.2),
    transparent,
    rgba(255, 107, 107, 0.22),
    transparent
  );
  animation: wave 14s ease-in-out infinite;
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

/* ---------- Header ---------- */
.header-row {
  margin-bottom: 1rem;
}

.header-title {
  font-size: 1.3rem;
  font-weight: 600;
  color: $secondary;

  .q-icon {
    color: $accent;
  }
}

/* ---------- Cards ---------- */
.exam-card {
  background: rgba(25, 25, 59, 0.8);
  backdrop-filter: blur(20px);
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 25px 45px rgba(0, 0, 0, 0.35);
}

/* ---------- Títulos de secciones ---------- */
.section-title {
  color: $secondary;
  font-weight: 600;
  font-size: 1.05rem;

  .q-icon {
    color: $accent;
  }
}

.text-neutral {
  color: $neutral;
}

/* ---------- Inputs ---------- */
.custom-input {
  :deep(.q-field__control) {
    background: rgba(255, 255, 255, 0.06);
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.22);
    backdrop-filter: blur(10px);
  }

  :deep(.q-field__native),
  :deep(.q-field__input),
  :deep(.q-field__label) {
    color: $secondary;
  }

  &.q-field--focused :deep(.q-field__control) {
    border-color: $accent;
    box-shadow: 0 0 0 3px rgba(255, 107, 107, 0.2);
  }
}

.disabled-input :deep(.q-field__control) {
  opacity: 0.7;
}

/* ---------- Lista de preguntas ---------- */
.preguntas-list {
  background: transparent;
  border-radius: 14px;
}

.pregunta-item {
  :deep(.q-item) {
    background: rgba(117, 129, 185, 0.9);
    color: $secondary;
  }

  :deep(.q-expansion-item__container) {
    border-bottom: 1px solid rgba(143, 125, 125, 0.08);
  }

  :deep(.q-item__label) {
    font-weight: 500;
  }

  :deep(.q-expansion-item__toggle-icon) {
    color: $accent;
  }
}

/* ---------- Botones ---------- */
.btn-main {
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

.back-button {
  padding: 0.55rem 1.4rem !important;
  border-radius: 999px !important;
  background: rgba(255, 255, 255, 0.05) !important;
  border: 1px solid rgba(255, 255, 255, 0.22) !important;
  color: $accent !important;
  font-weight: 500 !important;
  text-transform: none !important;

  &:hover {
    background: rgba(255, 255, 255, 0.1) !important;
    border-color: $accent !important;
    color: $primary !important;
  }
}

.btn-delete {
  padding: 0.6rem 1.3rem !important;
  border-radius: 999px !important;
  background: rgba(231, 76, 60, 0.16) !important;
  border: 1px solid rgba(231, 76, 60, 0.55) !important;
  color: #ffb3b3 !important;
  font-weight: 500 !important;
  text-transform: none !important;

  &:hover {
    background: rgba(231, 76, 60, 0.28) !important;
  }
}

.icon-btn {
  &.danger {
    color: #e74c3c !important;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.08) !important;
  }
}

.botones-finales {
  align-items: center;
}

/* ---------- Responsive ---------- */
@media (max-width: 768px) {
  .exam-container {
    padding: 1.2rem 0.4rem 1.6rem;
  }

  .header-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.6rem;
  }

  .botones-finales {
    flex-direction: column;
    gap: 0.8rem;
    align-items: stretch;

    .btn-main,
    .btn-delete {
      width: 100%;
      justify-content: center;
    }
  }
}
</style>

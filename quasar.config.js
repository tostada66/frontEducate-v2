/* eslint-env node */

import { configure } from "quasar/wrappers";

export default configure((ctx) => {
  // 🖥️ Backend local en tu PC
  const API_DEV_PC = "http://127.0.0.1:8000/api";

  // 📱 Backend local visto desde celular / emulador (misma red WiFi)
  const API_DEV_LAN = "http://192.168.100.50:8000/api";

  // 🌐 Backend en Render (producción)
  const API_RENDER = "https://backeducate.onrender.com/api";

  // ✅ Elegimos backend según comando:
  // npm run dev:local  -> local PC
  // npm run dev:render -> Render
  // npm run dev:lan    -> LAN (capactor)
  const target =
    process.env.API_TARGET || (ctx.mode.capacitor ? "lan" : "local");

  let API_URL = API_DEV_PC;
  if (target === "render") API_URL = API_RENDER;
  if (target === "lan") API_URL = API_DEV_LAN;
  if (target === "local") API_URL = API_DEV_PC;

  return {
    supportTS: false,

    css: ["app.scss", "plyr-global.css"],

    boot: ["pinia", "axios", "auth", "apexcharts", "plyr-css"],

    extras: ["roboto-font", "material-icons"],

    build: {
      vueRouterMode: "hash",

      env: {
        API_URL, // 👈 esto lo usa axios.js como baseURL
      },

      vitePlugins: [],
    },

    devServer: {
      https: false,
      host: "0.0.0.0",
      port: 9000,
      open: true,

      // ✅ El proxy SOLO sirve si tu frontend llama a "/api/..."
      // Si tu axios usa process.env.API_URL (con http://127... o https://render...),
      // el proxy ni se usa, pero dejarlo no molesta.
      proxy: {
        "/api": {
          target: "http://127.0.0.1:8000",
          changeOrigin: true,
        },
      },
    },

    framework: {
      config: {},
      plugins: ["Dialog", "Notify"],
    },

    animations: [],

    ssr: { pwa: false },

    pwa: {
      workboxMode: "generateSW",
      manifest: {
        name: "Proyect Plataforma",
        short_name: "Plataforma",
        description: "App Quasar",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#1976D2",
        icons: [
          {
            src: "icons/icon-128x128.png",
            sizes: "128x128",
            type: "image/png",
          },
          {
            src: "icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "icons/icon-256x256.png",
            sizes: "256x256",
            type: "image/png",
          },
          {
            src: "icons/icon-384x384.png",
            sizes: "384x384",
            type: "image/png",
          },
          {
            src: "icons/icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    },

    capacitor: {
      hideSplashscreen: true,
    },

    cordova: {},

    electron: {
      bundler: "packager",
    },
  };
});

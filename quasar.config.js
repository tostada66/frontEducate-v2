/* eslint-env node */

import { configure } from "quasar/wrappers";

export default configure((ctx) => {
  const API_DEV_PC = "http://127.0.0.1:8000/api"; // cuando pruebas en la PC
  const API_DEV_LAN = "http://192.168.100.50:8000/api"; // cuando usas APK / emulador

  return {
    supportTS: false,

    css: ["app.scss", "plyr-global.css"],

    boot: ["pinia", "axios", "auth", "apexcharts", "plyr-css"],

    extras: ["roboto-font", "material-icons"],

    build: {
      vueRouterMode: "hash",

      env: {
        // 👉 si estás en capacitor (APK), usa la IP LAN
        //    sino, usa el localhost de tu PC
        API_URL: ctx.mode.capacitor ? API_DEV_LAN : API_DEV_LAN,
        // si quieres que el navegador de la PC use 127.0.0.1,
        // cambia la línea de arriba por:
        // API_URL: ctx.mode.capacitor ? API_DEV_LAN : API_DEV_PC,
      },

      vitePlugins: [],
    },

    devServer: {
      https: false,
      host: "0.0.0.0",
      port: 9000,
      open: true,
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

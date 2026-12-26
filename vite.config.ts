import { fileURLToPath, URL } from "node:url"
import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"
import vueJsx from "@vitejs/plugin-vue-jsx"

const loader = "@cornerstonejs/dicom-image-loader"
const vtk = "@cornerstonejs/tools > @kitware/vtk.js"

export default defineConfig({
  plugins: [vue(), vueJsx()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  // Keep worker and WASM URLs intact while pre-bundling CommonJS dependencies in dev.
  optimizeDeps: {
    exclude: [loader],
    include: [
      // Share the pre-bundled metadata module between core and the image loader.
      "@cornerstonejs/metadata",
      `${loader} > dicom-parser`,
      `${loader} > @cornerstonejs/codec-charls/decodewasmjs`,
      `${loader} > @cornerstonejs/codec-libjpeg-turbo-8bit/decodewasmjs`,
      `${loader} > @cornerstonejs/codec-openjpeg/decodewasmjs`,
      `${loader} > @cornerstonejs/codec-openjph/wasmjs`,
      `${vtk} > fast-deep-equal`,
      `${vtk} > seedrandom`,
    ],
  },
})

# vue-cornerstone3d

[Open in StackBlitz](https://stackblitz.com/~/github.com/cornerstonejs/vue-cornerstone3d)

This Vue 3 and Vite example uses Cornerstone3D 6.0.0-beta.38. Home loads
a public CT series over DICOMweb and shows a sagittal reconstruction.
The example needs network access to retrieve the metadata and image frames.

[App startup](src/main.ts) initializes Cornerstone and the DICOM worker once.
[Viewport.vue](src/components/Viewport.vue) registers the image IDs as a display
set and mounts it on a planar viewport. The sagittal orientation makes
Cornerstone load the volume automatically. Leaving Home destroys the rendering
engine, removes the display set and releases the cached images and volume.

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

[vite.config.ts](vite.config.ts) keeps the DICOM image loader out of Vite's
dependency optimizer so the worker can resolve its WebAssembly files. Vite
pre-bundles `@cornerstonejs/metadata` for both core and the loader, along with
the CommonJS dependencies used by workers.

See the [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

You need Node.js 20.19+ or 22.12+, and Yarn 1.

```sh
yarn install --frozen-lockfile
```

### Compile and Hot-Reload for Development

```sh
yarn dev
```

After the image finishes loading, visit **About** and return to **Home**.
The same sagittal view should appear again.

### Type-check the project

```sh
yarn type-check
```

### Build and preview for production

```sh
yarn build
yarn preview
```

For a deployment under `/viewer/`, use the same base path for the build and preview.

```sh
yarn build --base /viewer/
yarn preview --base /viewer/
```

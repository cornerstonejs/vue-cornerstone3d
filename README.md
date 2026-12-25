# Cornerstone3D with Vue

A small Vue app that shows a CT series with [Cornerstone3D](https://www.cornerstonejs.org): one viewport, with tools to scroll, zoom, pan, change the window and measure a length.

It uses Vue 3.5, Vite 8, TypeScript 6 and Cornerstone3D 6.0 (beta).

[Try it in StackBlitz](https://stackblitz.com/~/github.com/cornerstonejs/vue-cornerstone3d/tree/beta), without installing anything.

## Run it

You need Node.js 20.19+ or 22.12+, and Yarn 1.

```sh
yarn
yarn dev
```

Open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `yarn dev` | Starts the dev server |
| `yarn build` | Checks the types and builds into `dist/` |
| `yarn preview` | Serves the build on http://localhost:4173 |

## Under a sub path

If your server has the app at `/subpath/` and not at `/`, Vite has to know:

```sh
yarn dev:subpath      # http://localhost:5173/subpath/
yarn build:subpath
yarn preview:subpath  # http://localhost:4173/subpath/
```

For another path, change `--base /subpath/` in `package.json`. The workers and WebAssembly files of Cornerstone3D follow it.

## Where to look

- [`src/cornerstone.ts`](src/cornerstone.ts) starts Cornerstone3D once for the app, and registers a DICOMweb series as a display set.
- [`src/components/Viewport.vue`](src/components/Viewport.vue) shows a display set. It creates its rendering engine and tools when it is mounted, and destroys them when it is unmounted.
- [`src/App.vue`](src/App.vue) names the series. Change it to show your own.

## Good to know

- **Keep Cornerstone objects out of `ref()` and `reactive()`.** Vue would wrap them in proxies. Use a plain variable or `shallowRef()`.
- **`optimizeDeps` in [`vite.config.ts`](vite.config.ts) is for the dev server.** The production build needs no setting for Cornerstone3D.
- **Yarn 1 does not install peer dependencies.** That is why `@dcmjs-org/core` and `@dcmjs-org/legacy` are in `package.json`. It also warns about others, which are already installed through the Cornerstone3D packages.

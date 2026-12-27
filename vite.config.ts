import react from "@vitejs/plugin-react";
import { defineConfig, UserConfigExport } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { assertDevOnlyIsLazy } from "./vite/assertDevOnlyIsLazy";
import { filePaths, filePathToRegExp } from "./vite/filePaths";
import { buildStatic } from "./vite/buildStatic";
import { servePrettyUrls } from "./vite/servePrettyUrls";
import { translations } from "./vite/translations";

function pwaIcon(kind: "regular" | "maskable", size: number) {
  const iconVersion = 8;
  return {
    src: `/app-icon-${kind}-${size}.png?v=${iconVersion}`,
    sizes: `${size}x${size}`,
    type: "image/png",
    ...(kind === "maskable" && { purpose: "maskable" }),
  };
}

// https://vitejs.dev/config/
export default defineConfig((env) => {
  const config: UserConfigExport = {
    server: {
      port: 1510,
    },
    preview: {
      port: 1510,
    },
    build: {
      sourcemap: true,
      rollupOptions: {
        output: {
          // Group all third-party code into one chunk with a content hash that
          // only changes when a dependency actually changes, so an
          // app-code-only deploy doesn't force returning visitors to
          // re-download unchanged vendor code. Matching ALL of node_modules
          // (rather than a narrow subset) is what makes this safe: there's no
          // leftover shared module for Rollup to ambiguously place on either
          // side. See vite/assertDevOnlyIsLazy.ts for why a narrow/partial
          // manualChunks predicate is dangerous.
          manualChunks(id) {
            const normalized = id.replaceAll("\\", "/");
            if (normalized.includes("/node_modules/")) {
              return "vendor";
            }
          },
        },
      },
    },
    css: {
      modules: {
        // Create a more descriptive name that's easier to map back to the
        // actual source file for easier debugging
        generateScopedName: "[name]__[local]--[hash:base64:5]",
      },
    },
    plugins: [
      react(),
      translations(),
      servePrettyUrls(),
      assertDevOnlyIsLazy(),
      buildStatic(),
      VitePWA({
        mode: env.mode !== "development" ? "production" : "development",
        registerType: "prompt",
        // https://web.dev/learn/pwa/web-app-manifest
        manifest: {
          name: "PKMN.help",
          short_name: "PKMN.help",
          description: "Pokémon Type Calculator",
          lang: "en",
          id: "/",
          start_url: "/",
          scope: "/",
          // orientation: "any",
          icons: [
            ...[16, 32, 180, 192, 512].map((size) => pwaIcon("regular", size)),
            ...[180, 192, 512].map((size) => pwaIcon("maskable", size)),
          ],

          // Since you can't override the theme and background colors based on
          // light/dark mode, it's best to hardcode dark values here. The OS may
          // respect your light/dark mode theme, but that means that if you
          // change the theme in JS it won't follow. Just hard code to dark mode
          // to avoid flashbanging anyone, and it just looks fine in light mode
          // anyway since it just overrides the Android navigation bar. The top
          // notification bar respects JS-based HTML <meta> tags. Let's make it
          // follow the darkest theme, Night mode.
          theme_color: "#000000",
          background_color: "#000000",
          // ^ you can override these values to missing with `undefined`, since
          // vite-plugin-pwa gives us teal and white by default lol. But this
          // has its own drawbacks.

          display: "standalone",
        },
        // These files are downloaded in the background automatically on first
        // page load and stored in the service worker cache.
        includeAssets: [
          "data-pkmn.json",
          "locales/*.json",
          "app-logo.svg",
          "app-icon-regular-*.png",
          "app-icon-*.png",
          "fonts/*.woff2",
        ],
        workbox: {
          navigateFallbackDenylist: [
            /^\/p\//,
            /^\/changelog\//,
            /^\/licenses\//,
            /^\/credits\//,
            /^\/404\//,
            // Without these, a direct browser navigation to a missing one hits
            // navigateFallback instead of the network, and gets the cached app
            // shell instead of a 404. See vite/filePaths.ts.
            ...filePaths.map(filePathToRegExp),
          ],
          // Dev-only and static pages shouldn't get cached in the service
          // worker. The internal-only "/_/" screens (see src/components/
          // App.tsx) are never statically imported, so Vite's automatic
          // code-splitting names their async chunks after the source file (e.g.
          // "ScreenDevIndex-[hash].js"). Match on that instead of forcing them
          // into a manually-named chunk, which previously caused Rollup to
          // sweep shared deps (including React) into that chunk and made it
          // load unconditionally on every page view. This led to an outage
          // because booting depended on a file that wasn't in the SW cache and
          // also didn't exist on the server any more.
          globIgnores: [
            "**/ScreenDev*.{js,css}",
            "changelog/**",
            "licenses/**",
            "credits/**",
            "404/**",
          ],
        },
      }),
    ],
  };
  return config;
});

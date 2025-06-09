import * as child from "child_process";
import path from "path";

import basicSsl from "@vitejs/plugin-basic-ssl";
import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vite";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import tsconfigPaths from "vite-tsconfig-paths";

import packageConfig from "./package.json";

import tailwindcss from "tailwindcss";

let commitHash: string = "unknown";
try {
  commitHash = child.execSync("git rev-parse --short HEAD").toString();
} catch (error) {
  console.error("Failed to get commit hash. Running in this mode will not be supported.");
}

// Plugin to hash index.html filename for Telegram WebView cache busting
function hashIndexPlugin() {
  return {
    name: "hash-index-html",
    generateBundle(options, bundle) {
      // Find the index.html entry
      const indexHtml = bundle["index.html"];
      if (indexHtml && indexHtml.type === "asset") {
        // Replace placeholders in HTML
        let source = indexHtml.source.toString();
        source = source.replace("%VITE_APP_VERSION%", packageConfig.version);
        source = source.replace("%VITE_BUILD_TIME%", Date.now().toString());

        // Generate hash from updated content
        const hash = require("crypto")
          .createHash("md5")
          .update(source)
          .digest("hex")
          .substring(0, 8);

        // Update source
        indexHtml.source = source;

        // Rename with hash
        const hashedName = `index.${hash}.html`;
        bundle[hashedName] = indexHtml;
        delete bundle["index.html"];

        // Update the filename
        indexHtml.fileName = hashedName;
      }
    },
  };
}

// Alternative: Plugin to add version query parameters to assets
function queryVersionPlugin() {
  return {
    name: "query-version",
    generateBundle(options, bundle) {
      const version = Date.now().toString(36); // Short timestamp

      // Update HTML to include version in asset URLs
      Object.keys(bundle).forEach((fileName) => {
        const chunk = bundle[fileName];
        if (chunk.type === "asset" && fileName.endsWith(".html")) {
          let source = chunk.source.toString();
          // Add version to CSS and JS files
          source = source.replace(
            /(href|src)="([^"]*\.(css|js))"/g,
            `$1="$2?v=${version}"`
          );
          chunk.source = source;
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    basicSsl({
      /** name of certification */
      name: "test",
      /** custom trust domains */
      domains: ["*.local"],
      /** custom certification directory */
      certDir: "./cert",
    }),
    nodePolyfills(),
    tsconfigPaths(),
    // Choose one of these approaches:
    hashIndexPlugin(), // Method 1: Hash filename
    // queryVersionPlugin(), // Method 2: Query parameters (uncomment to use instead)
  ],

  build: {
    // Enable minification for production
    minify: "esbuild",
    // Ensure proper asset hashing
    assetsDir: "assets",
    // Configure rollup for better chunking
    rollupOptions: {
      output: {
        // More aggressive file hashing
        entryFileNames: `assets/[name].[hash].js`,
        chunkFileNames: `assets/[name].[hash].js`,
        assetFileNames: `assets/[name].[hash].[ext]`,
        // Create separate chunks for better caching
        manualChunks: {
          vendor: ["react", "react-dom"],
          telegram: ["@telegram-apps/sdk"],
        },
      },
    },
  },

  server: {
    host: "architecton.local",
    port: 1111,
  },
  css: {
    postcss: {
      plugins: [tailwindcss()],
    },
  },

  define: {
    __APP_VERSION__: JSON.stringify(packageConfig.version),
    __COMMIT_HASH__: JSON.stringify(commitHash),
  },
  envDir: path.resolve(__dirname, "../../"), // Point to monorepo root
});

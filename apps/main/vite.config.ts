import * as child from "child_process";
import path from "path";

// import basicSsl from "@vitejs/plugin-basic-ssl";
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
  console.error(
    "Failed to get commit hash. Running in this mode will not be supported."
  );
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // basicSsl({
    //   /** name of certification */
    //   name: "test",
    //   /** custom trust domains */
    //   domains: ["*.local"],
    //   /** custom certification directory */
    //   certDir: "./cert",
    // }),
    nodePolyfills(),
    tsconfigPaths(),
  ],

  build: {
    minify: false,
    sourcemap: true,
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

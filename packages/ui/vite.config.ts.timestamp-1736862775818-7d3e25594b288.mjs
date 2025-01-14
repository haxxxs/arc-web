// vite.config.ts
import react from "file:///C:/Users/shige/arc-web/node_modules/.pnpm/@vitejs+plugin-react@4.3.1_vite@5.4.4_@types+node@22.5.4_/node_modules/@vitejs/plugin-react/dist/index.mjs";
import { globbySync } from "file:///C:/Users/shige/arc-web/node_modules/.pnpm/globby@14.0.2/node_modules/globby/index.js";
import preserveDirectives from "file:///C:/Users/shige/arc-web/node_modules/.pnpm/rollup-plugin-preserve-directives@0.4.0_rollup@4.21.2/node_modules/rollup-plugin-preserve-directives/dist/index.js";
import { defineConfig } from "file:///C:/Users/shige/arc-web/node_modules/.pnpm/vite@5.4.4_@types+node@22.5.4/node_modules/vite/dist/node/index.js";
import dtsPlugin from "file:///C:/Users/shige/arc-web/node_modules/.pnpm/vite-plugin-dts@4.2.1_@types+node@22.5.4_rollup@4.21.2_typescript@5.6.2_vite@5.4.4_@types+node@22.5.4_/node_modules/vite-plugin-dts/dist/index.mjs";
import createExternal from "file:///C:/Users/shige/arc-web/node_modules/.pnpm/vite-plugin-external@4.3.1/node_modules/vite-plugin-external/dist/index.mjs";
import tsconfigPaths from "file:///C:/Users/shige/arc-web/node_modules/.pnpm/vite-tsconfig-paths@5.0.1_typescript@5.6.2_vite@5.4.4_@types+node@22.5.4_/node_modules/vite-tsconfig-paths/dist/index.js";

// package.json
var package_default = {
  name: "@arc/ui",
  version: "0.4.3",
  private: true,
  description: "Arc UI Design System Components Library",
  license: "MIT",
  author: "Arc",
  sideEffects: false,
  type: "module",
  exports: {
    "./*": {
      types: "./dist/primitives/*/index.d.ts",
      require: "./dist/primitives/*/index.cjs",
      default: "./dist/primitives/*/index.js"
    },
    "./cn": {
      types: "./dist/utils/cn.d.ts",
      require: "./dist/utils/cn.cjs",
      default: "./dist/utils/cn.js"
    },
    "./icons/*": {
      types: "./dist/assets/icons/*.d.ts",
      require: "./dist/assets/icons/*.cjs",
      default: "./dist/assets/icons/*.js"
    },
    "./features/*": {
      types: "./dist/features/*.d.ts",
      require: "./dist/features/*.cjs",
      default: "./dist/features/*.js"
    }
  },
  files: [
    "dist"
  ],
  scripts: {
    build: "vite build",
    "build-storybook": "storybook build",
    clean: "rm -rf dist storybook-static *.tsbuildinfo",
    dev: "vite build -w",
    lint: "eslint .  --max-warnings 0",
    storybook: "storybook dev -p 6006 --no-open",
    "test-storybook": "test-storybook",
    typecheck: "tsc"
  },
  dependencies: {
    "@arc/i18n": "workspace:*",
    "@radix-ui/colors": "^3.0.0",
    "@storybook/addon-a11y": "^8.2.9",
    "@storybook/addon-essentials": "^8.2.9",
    "@storybook/addon-interactions": "^8.2.9",
    "@storybook/addon-links": "^8.2.9",
    "@storybook/addon-onboarding": "^8.2.9",
    "@storybook/addon-themes": "^8.2.9",
    "@storybook/addon-viewport": "^8.2.9",
    "@storybook/manager-api": "^8.2.9",
    "@storybook/react": "^8.2.9",
    "@storybook/react-vite": "^8.2.9",
    "@storybook/theming": "^8.2.9",
    "@storybook/types": "^8.2.9",
    "class-variance-authority": "^0.7.0",
    clsx: "^2.1.1",
    react: "^18.3.1",
    "react-dom": "^18.3.1",
    "react-snap-carousel": "^0.5.0",
    storybook: "^8.2.9"
  },
  devDependencies: {
    "@arc/assets": "workspace:*",
    "@arc/eslint-config": "workspace:*",
    "@arc/typescript-config": "workspace:*",
    "@storybook/react": "^8.2.9",
    "@storybook/test": "^8.2.9",
    "@types/react": "^18.3.5",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    autoprefixer: "^10.4.20",
    globby: "^14.0.2",
    playwright: "^1.46.1",
    postcss: "^8.4.45",
    "rollup-plugin-preserve-directives": "^0.4.0",
    storybook: "^8.2.9",
    "tailwind-merge": "^2.5.2",
    tailwindcss: "^3.4.10",
    vite: "^5.4.2",
    "vite-plugin-dts": "^4.1.0",
    "vite-plugin-external": "^4.3.1",
    "vite-tsconfig-paths": "^5.0.1"
  }
};

// vite.config.ts
var vite_config_default = defineConfig({
  plugins: [
    react(),
    tsconfigPaths(),
    createExternal({
      nodeBuiltins: true,
      externalizeDeps: Object.keys(package_default.dependencies)
    }),
    dtsPlugin({
      compilerOptions: {
        tsBuildInfoFile: "tsconfig.build.tsbuildinfo",
        outDir: "dist",
        rootDir: "src",
        noEmit: false
      },
      include: ["src/**/*.ts", "src/**/*.tsx"],
      exclude: ["src/storybook-utils", "**/*.stories.tsx"]
    })
  ],
  build: {
    sourcemap: true,
    rollupOptions: {
      plugins: [
        preserveDirectives({
          suppressPreserveModulesWarning: true
        })
      ],
      output: {
        preserveModules: true,
        preserveModulesRoot: "src",
        dir: "dist"
      },
      treeshake: true,
      onwarn(warning, defaultHandler) {
        if (warning.code === "SOURCEMAP_ERROR") {
          return;
        }
        defaultHandler(warning);
      }
    },
    lib: {
      formats: ["es", "cjs"],
      entry: globbySync([
        "./src/primitives/*/index.tsx",
        "./src/utils/cn.ts",
        "./src/assets/icons/*.tsx",
        "./src/features/*/*.tsx",
        "./src/features/**/*.tsx"
      ])
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiLCAicGFja2FnZS5qc29uIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcc2hpZ2VcXFxcYXJjLXdlYlxcXFxwYWNrYWdlc1xcXFx1aVwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcc2hpZ2VcXFxcYXJjLXdlYlxcXFxwYWNrYWdlc1xcXFx1aVxcXFx2aXRlLmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovVXNlcnMvc2hpZ2UvYXJjLXdlYi9wYWNrYWdlcy91aS92aXRlLmNvbmZpZy50c1wiO2ltcG9ydCByZWFjdCBmcm9tIFwiQHZpdGVqcy9wbHVnaW4tcmVhY3RcIjtcclxuaW1wb3J0IHsgZ2xvYmJ5U3luYyB9IGZyb20gXCJnbG9iYnlcIjtcclxuaW1wb3J0IHByZXNlcnZlRGlyZWN0aXZlcyBmcm9tIFwicm9sbHVwLXBsdWdpbi1wcmVzZXJ2ZS1kaXJlY3RpdmVzXCI7XHJcbmltcG9ydCB7IGRlZmluZUNvbmZpZywgUGx1Z2luT3B0aW9uIH0gZnJvbSBcInZpdGVcIjtcclxuaW1wb3J0IGR0c1BsdWdpbiBmcm9tIFwidml0ZS1wbHVnaW4tZHRzXCI7XHJcbmltcG9ydCBjcmVhdGVFeHRlcm5hbCBmcm9tIFwidml0ZS1wbHVnaW4tZXh0ZXJuYWxcIjtcclxuaW1wb3J0IHRzY29uZmlnUGF0aHMgZnJvbSBcInZpdGUtdHNjb25maWctcGF0aHNcIjtcclxuXHJcbmltcG9ydCBwa2cgZnJvbSBcIi4vcGFja2FnZS5qc29uXCI7XHJcblxyXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xyXG4gIHBsdWdpbnM6IFtcclxuICAgIHJlYWN0KCksXHJcbiAgICB0c2NvbmZpZ1BhdGhzKCksXHJcbiAgICBjcmVhdGVFeHRlcm5hbCh7XHJcbiAgICAgIG5vZGVCdWlsdGluczogdHJ1ZSxcclxuICAgICAgZXh0ZXJuYWxpemVEZXBzOiBPYmplY3Qua2V5cyhwa2cuZGVwZW5kZW5jaWVzKSxcclxuICAgIH0pIGFzIHVua25vd24gYXMgUGx1Z2luT3B0aW9uLFxyXG4gICAgZHRzUGx1Z2luKHtcclxuICAgICAgY29tcGlsZXJPcHRpb25zOiB7XHJcbiAgICAgICAgdHNCdWlsZEluZm9GaWxlOiBcInRzY29uZmlnLmJ1aWxkLnRzYnVpbGRpbmZvXCIsXHJcbiAgICAgICAgb3V0RGlyOiBcImRpc3RcIixcclxuICAgICAgICByb290RGlyOiBcInNyY1wiLFxyXG4gICAgICAgIG5vRW1pdDogZmFsc2UsXHJcbiAgICAgIH0sXHJcbiAgICAgIGluY2x1ZGU6IFtcInNyYy8qKi8qLnRzXCIsIFwic3JjLyoqLyoudHN4XCJdLFxyXG4gICAgICBleGNsdWRlOiBbXCJzcmMvc3Rvcnlib29rLXV0aWxzXCIsIFwiKiovKi5zdG9yaWVzLnRzeFwiXSxcclxuICAgIH0pLFxyXG4gIF0sXHJcbiAgYnVpbGQ6IHtcclxuICAgIHNvdXJjZW1hcDogdHJ1ZSxcclxuICAgIHJvbGx1cE9wdGlvbnM6IHtcclxuICAgICAgcGx1Z2luczogW1xyXG4gICAgICAgIHByZXNlcnZlRGlyZWN0aXZlcyh7XHJcbiAgICAgICAgICBzdXBwcmVzc1ByZXNlcnZlTW9kdWxlc1dhcm5pbmc6IHRydWUsXHJcbiAgICAgICAgfSksXHJcbiAgICAgIF0sXHJcbiAgICAgIG91dHB1dDoge1xyXG4gICAgICAgIHByZXNlcnZlTW9kdWxlczogdHJ1ZSxcclxuICAgICAgICBwcmVzZXJ2ZU1vZHVsZXNSb290OiBcInNyY1wiLFxyXG4gICAgICAgIGRpcjogXCJkaXN0XCIsXHJcbiAgICAgIH0sXHJcbiAgICAgIHRyZWVzaGFrZTogdHJ1ZSxcclxuICAgICAgb253YXJuKHdhcm5pbmcsIGRlZmF1bHRIYW5kbGVyKSB7XHJcbiAgICAgICAgaWYgKHdhcm5pbmcuY29kZSA9PT0gXCJTT1VSQ0VNQVBfRVJST1JcIikge1xyXG4gICAgICAgICAgcmV0dXJuO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgZGVmYXVsdEhhbmRsZXIod2FybmluZyk7XHJcbiAgICAgIH0sXHJcbiAgICB9LFxyXG4gICAgbGliOiB7XHJcbiAgICAgIGZvcm1hdHM6IFtcImVzXCIsIFwiY2pzXCJdLFxyXG4gICAgICBlbnRyeTogZ2xvYmJ5U3luYyhbXHJcbiAgICAgICAgXCIuL3NyYy9wcmltaXRpdmVzLyovaW5kZXgudHN4XCIsXHJcbiAgICAgICAgXCIuL3NyYy91dGlscy9jbi50c1wiLFxyXG4gICAgICAgIFwiLi9zcmMvYXNzZXRzL2ljb25zLyoudHN4XCIsXHJcbiAgICAgICAgXCIuL3NyYy9mZWF0dXJlcy8qLyoudHN4XCIsXHJcbiAgICAgICAgXCIuL3NyYy9mZWF0dXJlcy8qKi8qLnRzeFwiLFxyXG4gICAgICBdKSxcclxuICAgIH0sXHJcbiAgfSxcclxufSk7XHJcbiIsICJ7XHJcbiAgXCJuYW1lXCI6IFwiQGFyYy91aVwiLFxyXG4gIFwidmVyc2lvblwiOiBcIjAuNC4zXCIsXHJcbiAgXCJwcml2YXRlXCI6IHRydWUsXHJcbiAgXCJkZXNjcmlwdGlvblwiOiBcIkFyYyBVSSBEZXNpZ24gU3lzdGVtIENvbXBvbmVudHMgTGlicmFyeVwiLFxyXG4gIFwibGljZW5zZVwiOiBcIk1JVFwiLFxyXG4gIFwiYXV0aG9yXCI6IFwiQXJjXCIsXHJcbiAgXCJzaWRlRWZmZWN0c1wiOiBmYWxzZSxcclxuICBcInR5cGVcIjogXCJtb2R1bGVcIixcclxuICBcImV4cG9ydHNcIjoge1xyXG4gICAgXCIuLypcIjoge1xyXG4gICAgICBcInR5cGVzXCI6IFwiLi9kaXN0L3ByaW1pdGl2ZXMvKi9pbmRleC5kLnRzXCIsXHJcbiAgICAgIFwicmVxdWlyZVwiOiBcIi4vZGlzdC9wcmltaXRpdmVzLyovaW5kZXguY2pzXCIsXHJcbiAgICAgIFwiZGVmYXVsdFwiOiBcIi4vZGlzdC9wcmltaXRpdmVzLyovaW5kZXguanNcIlxyXG4gICAgfSxcclxuICAgIFwiLi9jblwiOiB7XHJcbiAgICAgIFwidHlwZXNcIjogXCIuL2Rpc3QvdXRpbHMvY24uZC50c1wiLFxyXG4gICAgICBcInJlcXVpcmVcIjogXCIuL2Rpc3QvdXRpbHMvY24uY2pzXCIsXHJcbiAgICAgIFwiZGVmYXVsdFwiOiBcIi4vZGlzdC91dGlscy9jbi5qc1wiXHJcbiAgICB9LFxyXG4gICAgXCIuL2ljb25zLypcIjoge1xyXG4gICAgICBcInR5cGVzXCI6IFwiLi9kaXN0L2Fzc2V0cy9pY29ucy8qLmQudHNcIixcclxuICAgICAgXCJyZXF1aXJlXCI6IFwiLi9kaXN0L2Fzc2V0cy9pY29ucy8qLmNqc1wiLFxyXG4gICAgICBcImRlZmF1bHRcIjogXCIuL2Rpc3QvYXNzZXRzL2ljb25zLyouanNcIlxyXG4gICAgfSxcclxuICAgIFwiLi9mZWF0dXJlcy8qXCI6IHtcclxuICAgICAgXCJ0eXBlc1wiOiBcIi4vZGlzdC9mZWF0dXJlcy8qLmQudHNcIixcclxuICAgICAgXCJyZXF1aXJlXCI6IFwiLi9kaXN0L2ZlYXR1cmVzLyouY2pzXCIsXHJcbiAgICAgIFwiZGVmYXVsdFwiOiBcIi4vZGlzdC9mZWF0dXJlcy8qLmpzXCJcclxuICAgIH1cclxuICB9LFxyXG4gIFwiZmlsZXNcIjogW1xyXG4gICAgXCJkaXN0XCJcclxuICBdLFxyXG4gIFwic2NyaXB0c1wiOiB7XHJcbiAgICBcImJ1aWxkXCI6IFwidml0ZSBidWlsZFwiLFxyXG4gICAgXCJidWlsZC1zdG9yeWJvb2tcIjogXCJzdG9yeWJvb2sgYnVpbGRcIixcclxuICAgIFwiY2xlYW5cIjogXCJybSAtcmYgZGlzdCBzdG9yeWJvb2stc3RhdGljICoudHNidWlsZGluZm9cIixcclxuICAgIFwiZGV2XCI6IFwidml0ZSBidWlsZCAtd1wiLFxyXG4gICAgXCJsaW50XCI6IFwiZXNsaW50IC4gIC0tbWF4LXdhcm5pbmdzIDBcIixcclxuICAgIFwic3Rvcnlib29rXCI6IFwic3Rvcnlib29rIGRldiAtcCA2MDA2IC0tbm8tb3BlblwiLFxyXG4gICAgXCJ0ZXN0LXN0b3J5Ym9va1wiOiBcInRlc3Qtc3Rvcnlib29rXCIsXHJcbiAgICBcInR5cGVjaGVja1wiOiBcInRzY1wiXHJcbiAgfSxcclxuICBcImRlcGVuZGVuY2llc1wiOiB7XHJcbiAgICBcIkBhcmMvaTE4blwiOiBcIndvcmtzcGFjZToqXCIsXHJcbiAgICBcIkByYWRpeC11aS9jb2xvcnNcIjogXCJeMy4wLjBcIixcclxuICAgIFwiQHN0b3J5Ym9vay9hZGRvbi1hMTF5XCI6IFwiXjguMi45XCIsXHJcbiAgICBcIkBzdG9yeWJvb2svYWRkb24tZXNzZW50aWFsc1wiOiBcIl44LjIuOVwiLFxyXG4gICAgXCJAc3Rvcnlib29rL2FkZG9uLWludGVyYWN0aW9uc1wiOiBcIl44LjIuOVwiLFxyXG4gICAgXCJAc3Rvcnlib29rL2FkZG9uLWxpbmtzXCI6IFwiXjguMi45XCIsXHJcbiAgICBcIkBzdG9yeWJvb2svYWRkb24tb25ib2FyZGluZ1wiOiBcIl44LjIuOVwiLFxyXG4gICAgXCJAc3Rvcnlib29rL2FkZG9uLXRoZW1lc1wiOiBcIl44LjIuOVwiLFxyXG4gICAgXCJAc3Rvcnlib29rL2FkZG9uLXZpZXdwb3J0XCI6IFwiXjguMi45XCIsXHJcbiAgICBcIkBzdG9yeWJvb2svbWFuYWdlci1hcGlcIjogXCJeOC4yLjlcIixcclxuICAgIFwiQHN0b3J5Ym9vay9yZWFjdFwiOiBcIl44LjIuOVwiLFxyXG4gICAgXCJAc3Rvcnlib29rL3JlYWN0LXZpdGVcIjogXCJeOC4yLjlcIixcclxuICAgIFwiQHN0b3J5Ym9vay90aGVtaW5nXCI6IFwiXjguMi45XCIsXHJcbiAgICBcIkBzdG9yeWJvb2svdHlwZXNcIjogXCJeOC4yLjlcIixcclxuICAgIFwiY2xhc3MtdmFyaWFuY2UtYXV0aG9yaXR5XCI6IFwiXjAuNy4wXCIsXHJcbiAgICBcImNsc3hcIjogXCJeMi4xLjFcIixcclxuICAgIFwicmVhY3RcIjogXCJeMTguMy4xXCIsXHJcbiAgICBcInJlYWN0LWRvbVwiOiBcIl4xOC4zLjFcIixcclxuICAgIFwicmVhY3Qtc25hcC1jYXJvdXNlbFwiOiBcIl4wLjUuMFwiLFxyXG4gICAgXCJzdG9yeWJvb2tcIjogXCJeOC4yLjlcIlxyXG4gIH0sXHJcbiAgXCJkZXZEZXBlbmRlbmNpZXNcIjoge1xyXG4gICAgXCJAYXJjL2Fzc2V0c1wiOiBcIndvcmtzcGFjZToqXCIsXHJcbiAgICBcIkBhcmMvZXNsaW50LWNvbmZpZ1wiOiBcIndvcmtzcGFjZToqXCIsXHJcbiAgICBcIkBhcmMvdHlwZXNjcmlwdC1jb25maWdcIjogXCJ3b3Jrc3BhY2U6KlwiLFxyXG4gICAgXCJAc3Rvcnlib29rL3JlYWN0XCI6IFwiXjguMi45XCIsXHJcbiAgICBcIkBzdG9yeWJvb2svdGVzdFwiOiBcIl44LjIuOVwiLFxyXG4gICAgXCJAdHlwZXMvcmVhY3RcIjogXCJeMTguMy41XCIsXHJcbiAgICBcIkB0eXBlcy9yZWFjdC1kb21cIjogXCJeMTguMy4wXCIsXHJcbiAgICBcIkB2aXRlanMvcGx1Z2luLXJlYWN0XCI6IFwiXjQuMy4xXCIsXHJcbiAgICBcImF1dG9wcmVmaXhlclwiOiBcIl4xMC40LjIwXCIsXHJcbiAgICBcImdsb2JieVwiOiBcIl4xNC4wLjJcIixcclxuICAgIFwicGxheXdyaWdodFwiOiBcIl4xLjQ2LjFcIixcclxuICAgIFwicG9zdGNzc1wiOiBcIl44LjQuNDVcIixcclxuICAgIFwicm9sbHVwLXBsdWdpbi1wcmVzZXJ2ZS1kaXJlY3RpdmVzXCI6IFwiXjAuNC4wXCIsXHJcbiAgICBcInN0b3J5Ym9va1wiOiBcIl44LjIuOVwiLFxyXG4gICAgXCJ0YWlsd2luZC1tZXJnZVwiOiBcIl4yLjUuMlwiLFxyXG4gICAgXCJ0YWlsd2luZGNzc1wiOiBcIl4zLjQuMTBcIixcclxuICAgIFwidml0ZVwiOiBcIl41LjQuMlwiLFxyXG4gICAgXCJ2aXRlLXBsdWdpbi1kdHNcIjogXCJeNC4xLjBcIixcclxuICAgIFwidml0ZS1wbHVnaW4tZXh0ZXJuYWxcIjogXCJeNC4zLjFcIixcclxuICAgIFwidml0ZS10c2NvbmZpZy1wYXRoc1wiOiBcIl41LjAuMVwiXHJcbiAgfVxyXG59XHJcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBb1MsT0FBTyxXQUFXO0FBQ3RULFNBQVMsa0JBQWtCO0FBQzNCLE9BQU8sd0JBQXdCO0FBQy9CLFNBQVMsb0JBQWtDO0FBQzNDLE9BQU8sZUFBZTtBQUN0QixPQUFPLG9CQUFvQjtBQUMzQixPQUFPLG1CQUFtQjs7O0FDTjFCO0FBQUEsRUFDRSxNQUFRO0FBQUEsRUFDUixTQUFXO0FBQUEsRUFDWCxTQUFXO0FBQUEsRUFDWCxhQUFlO0FBQUEsRUFDZixTQUFXO0FBQUEsRUFDWCxRQUFVO0FBQUEsRUFDVixhQUFlO0FBQUEsRUFDZixNQUFRO0FBQUEsRUFDUixTQUFXO0FBQUEsSUFDVCxPQUFPO0FBQUEsTUFDTCxPQUFTO0FBQUEsTUFDVCxTQUFXO0FBQUEsTUFDWCxTQUFXO0FBQUEsSUFDYjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sT0FBUztBQUFBLE1BQ1QsU0FBVztBQUFBLE1BQ1gsU0FBVztBQUFBLElBQ2I7QUFBQSxJQUNBLGFBQWE7QUFBQSxNQUNYLE9BQVM7QUFBQSxNQUNULFNBQVc7QUFBQSxNQUNYLFNBQVc7QUFBQSxJQUNiO0FBQUEsSUFDQSxnQkFBZ0I7QUFBQSxNQUNkLE9BQVM7QUFBQSxNQUNULFNBQVc7QUFBQSxNQUNYLFNBQVc7QUFBQSxJQUNiO0FBQUEsRUFDRjtBQUFBLEVBQ0EsT0FBUztBQUFBLElBQ1A7QUFBQSxFQUNGO0FBQUEsRUFDQSxTQUFXO0FBQUEsSUFDVCxPQUFTO0FBQUEsSUFDVCxtQkFBbUI7QUFBQSxJQUNuQixPQUFTO0FBQUEsSUFDVCxLQUFPO0FBQUEsSUFDUCxNQUFRO0FBQUEsSUFDUixXQUFhO0FBQUEsSUFDYixrQkFBa0I7QUFBQSxJQUNsQixXQUFhO0FBQUEsRUFDZjtBQUFBLEVBQ0EsY0FBZ0I7QUFBQSxJQUNkLGFBQWE7QUFBQSxJQUNiLG9CQUFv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

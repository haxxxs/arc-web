interface ImportMetaWithEnv extends ImportMeta {
  env: Record<string, string>;
}

export const appPlatform =
  (import.meta as ImportMetaWithEnv).env["VITE_PLATFORM"] || ("tma" as "tma" | "web" | "android" | "ios");

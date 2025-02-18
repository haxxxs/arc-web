import { retrieveLaunchParams } from "@telegram-apps/sdk";
import { atom } from "jotai";

export const isTmaEnvironmentAtom = atom(() => {
  try {
    retrieveLaunchParams();
    return true;
  } catch {
    return false;
  }
});

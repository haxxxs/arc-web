import type { Config } from "tailwindcss";

import plugin from "tailwindcss";

const config: Omit<Config, "content"> = {
  theme: {
    extend: {
      boxShadow: {
        none: "0 0 #0000",
        md: "0px 4px 8px -2px #18181B0F",
        elevation3: "var(--shadow-elevation-3)",
        "tonconnect-app-logo-light":
          "0px 4px 4px 0px rgba(0, 0, 0, 0.04), 12px 12px 24px 0px rgba(7, 172, 255, 0.06), -8px 12px 24px 0px rgba(0, 82, 234, 0.08), 0px 4px 24px 0px rgba(98, 77, 227, 0.12)",
        "tonconnect-app-logo-dark":
          "0px 4px 4px 0px rgba(0, 0, 0, 0.04), 12px 12px 24px 0px rgba(7, 172, 255, 0.06), -8px 12px 24px 0px rgba(0, 82, 234, 0.08), 0px 4px 24px 0px rgba(98, 77, 227, 0.12)",
      },

      spacing: {
        19: "4.75rem",
        17: "4.25rem",
      },

      colors: {
        text: "var(--text)",
        "text-secondary": "var(--text-secondary)",

        background: "var(--background)",
        "background-secondary": "var(--background-secondary)",

        accent: {
          DEFAULT: "var(--accent)",
          active: "blue",
          focus: "red",
        },
        "accent-2": {
          DEFAULT: "var(--accent-2)",
          focus: "red",
          active: "blue",
        },

        positive: {
          DEFAULT: "var(--text-positive)",
          background: "var(--background-positive)",
        },

        negative: {
          DEFAULT: "var(--text-negative)",
          background: "var(--background-negative)",
        },

        warning: "var(--warning)",
        info: "var(--info)",

        separator: "var(--separator)",

        "icon-fill": "var(--icon-fill)",
      },

      fontSize: {
        base: ["15px", "20px"],

        headline: ["16px", "20px"],
        subhead: ["14px", "18px"],

        "caption-1": ["13px", "16px"],
        "caption-2": ["12px", "14px"],
        "caption-3": ["11px", "14px"],
        "caption-4": ["9px", "12px"],

        "title-1": ["24px", "28px"],
        "title-2": ["20px", "24px"],
      },

      fontFamily: {
        sans: ["Roboto", "'Helvetica Neue'", "Arial", "sans-serif"],
      },
      
      backgroundImage: {
        "partner-animation":
          "linear-gradient(135deg, rgba(247, 249, 251, 0) 0%, rgba(247, 249, 251, 0.25) 39.58%, rgba(247, 249, 251, 0.5) 52.08%, rgba(247, 249, 251, 0.25) 64.58%, rgba(247, 249, 251, 0) 100%)",
        "tonconnect-app-logo-light":
          "radial-gradient(70.71% 70.71% at 50% 50%, rgba(255, 255, 255, 0.30) 60.42%, rgba(106, 205, 255, 0.30) 100%)",
        "tonconnect-app-logo-dark":
          "radial-gradient(70.71% 70.71% at 50% 50%, rgba(255, 255, 255, 0.08) 60.42%, rgba(106, 205, 255, 0.08) 100%)",
      },
      
      keyframes: {
        gradientAnimation: {
          "0%": { backgroundPosition: "100% 50%" },
          "50%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "100% 50%" },
        },
        shake: {
          "10%, 90%": { transform: "translate3d(-1px, 0, 0)" },
          "20%, 80%": { transform: "translate3d(2px, 0, 0)" },
          "30%, 50%, 70%": { transform: "translate3d(-4px, 0, 0)" },
          "40%, 60%": { transform: "translate3d(4px, 0, 0)" },
        },
      },
      animation: {
        gradientAnimation: "gradientAnimation 8s ease infinite",
        shake: "shake 0.82s cubic-bezier(.36,.07,.19,.97) both",
      },
      backgroundSize: {
        "200": "200% 200%",
      },
    },
  },

  plugins: [
    // @ts-ignore
    plugin(({ addVariant }) => {
      addVariant("hover-not-disabled", "&:hover:not(:disabled)");
      addVariant("focus-not-disabled", "&:focus:not(:disabled)");
      addVariant("active-not-disabled", "&:active:not(:disabled)");
    }),
  ],
};
export default config;

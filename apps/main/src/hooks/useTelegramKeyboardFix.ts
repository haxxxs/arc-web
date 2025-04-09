import { useEffect } from "react";

export function useTelegramKeyboardFix() {
  useEffect(() => {
    let originalHeight = window.innerHeight;
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    let isInputFocused = false;
    let focusedElement: HTMLElement | null = null;

    function adjustHeight() {
      if (originalHeight === 0 || originalHeight < window.innerHeight) {
        originalHeight = window.innerHeight;
      }

      document.body.style.height = `${window.innerHeight}px`;

      if (isIOS) {
        if (!isInputFocused) {
          document.body.style.position = "fixed";
          document.body.style.width = "100%";
          document.documentElement.style.position = "fixed";
          document.documentElement.style.width = "100%";
        }
      }

      document.documentElement.style.setProperty(
        "--vh",
        `${window.innerHeight * 0.01}px`
      );

      if (isInputFocused && focusedElement) {
        const rect = focusedElement.getBoundingClientRect();
        if (rect.bottom > window.innerHeight * 0.7) {
          window.scrollTo({
            top: rect.top - 100,
            behavior: "smooth",
          });
        }
      }
    }

    function handleFocus(e: Event) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        isInputFocused = true;
        focusedElement = e.target as HTMLElement;

        if (isIOS) {
          document.body.style.position = "";
          document.body.style.width = "";
          document.documentElement.style.position = "";
          document.documentElement.style.width = "";
          document.body.style.overflow = "auto";
        }

        setTimeout(() => {
          const rect = focusedElement?.getBoundingClientRect();
          const viewportHeight = window.innerHeight;

          if (rect && rect.bottom > viewportHeight * 0.7) {
            window.scrollTo({
              top: rect.top - 100,
              behavior: "smooth",
            });
          }
        }, 300);
      }
    }

    function handleBlur() {
      isInputFocused = false;
      focusedElement = null;

      if (isIOS) {
        setTimeout(() => {
          if (!isInputFocused) {
            document.body.style.position = "fixed";
            document.body.style.width = "100%";
            document.documentElement.style.position = "fixed";
            document.documentElement.style.width = "100%";
            document.body.style.overflow = "hidden";
            adjustHeight();
          }
        }, 100);
      }
    }

    const style = document.createElement("style");
    style.textContent = `
      body {
        min-height: 100vh;
        min-height: calc(var(--vh, 1vh) * 100);
        overflow-x: hidden;
      }
    `;
    document.head.appendChild(style);

    window.addEventListener("resize", adjustHeight);
    document.addEventListener("focus", handleFocus, true);
    document.addEventListener("blur", handleBlur, true);

    adjustHeight();

    return () => {
      window.removeEventListener("resize", adjustHeight);
      document.removeEventListener("focus", handleFocus, true);
      document.removeEventListener("blur", handleBlur, true);
      document.head.removeChild(style);

      document.body.style.height = "";
      document.body.style.position = "";
      document.body.style.width = "";
      document.body.style.overflow = "";
      document.documentElement.style.position = "";
      document.documentElement.style.width = "";
    };
  }, []);
}

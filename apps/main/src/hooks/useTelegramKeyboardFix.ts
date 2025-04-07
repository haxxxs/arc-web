import { useEffect } from "react";

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        isExpanded?: boolean;
        expand: () => void;
      };
    };
  }
}

export function useTelegramKeyboardFix() {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    document.body.style.height = "100%";
    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.height = "100%";

    const handleFocus = (e: Event) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        const targetElement = e.target as HTMLElement;
        const rect = targetElement.getBoundingClientRect();

        const scrollTop =
          document.documentElement.scrollTop || document.body.scrollTop;
        const targetScrollPosition = scrollTop + rect.top - 100; // 100px отступ сверху

        document.documentElement.scrollTo({
          top: Math.max(0, targetScrollPosition),
          behavior: "smooth",
        });

        setTimeout(() => {
          const updatedRect = targetElement.getBoundingClientRect();
          const updatedScrollTop =
            document.documentElement.scrollTop || document.body.scrollTop;
          const adjustedPosition = updatedScrollTop + updatedRect.top - 100;

          document.documentElement.scrollTo({
            top: Math.max(0, adjustedPosition),
            behavior: "smooth",
          });
        }, 300);
      }
    };

    const preventScroll = () => {
      const scrollTop =
        document.documentElement.scrollTop || document.body.scrollTop;
      if (scrollTop > 100) {
        document.documentElement.scrollTo(0, 100);
      }
    };

    const style = document.createElement("style");
    style.textContent = `
      html, body {
        overflow: hidden !important;
        height: 100% !important;
        position: fixed !important;
        width: 100% !important;
        touch-action: none !important;
      }
      
      input, textarea {
        z-index: 10;
        position: relative;
        -webkit-transform: translateZ(0);
        transform: translateZ(0);
      }
      
      input:focus, textarea:focus {
        caret-color: currentColor !important;
      }
      
      /* Класс для обработки фокуса */
      .input-focused {
        position: relative;
        z-index: 100;
      }
    `;
    document.head.appendChild(style);

    document.addEventListener("focus", handleFocus, true);
    document.addEventListener("touchmove", preventScroll, { passive: false });
    document.addEventListener("scroll", preventScroll, { passive: false });
    document.addEventListener("resize", preventScroll as EventListener, {
      passive: false,
    });

    document.documentElement.scrollTo(0, 0);

    if (window.Telegram?.WebApp && !window.Telegram.WebApp.isExpanded) {
      window.Telegram.WebApp.expand();
    }

    return () => {
      document.body.style.overflow = "";
      document.body.style.height = "";
      document.documentElement.style.overflow = "";
      document.documentElement.style.height = "";

      document.removeEventListener("focus", handleFocus, true);
      document.removeEventListener("touchmove", preventScroll);
      document.removeEventListener("scroll", preventScroll);
      document.removeEventListener("resize", preventScroll as EventListener);

      document.head.removeChild(style);
    };
  }, []);
}

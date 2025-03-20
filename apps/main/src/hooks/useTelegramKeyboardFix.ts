import { useEffect, useRef } from "react";
import { viewport } from "@telegram-apps/sdk-react";

export function useTelegramKeyboardFix() {
  const previousHeight = useRef<number | null>(null);
  const isKeyboardOpen = useRef(false);

  useEffect(() => {
    if (!viewport) return;

    const handleViewportResize = () => {
      const currentHeight = Number(viewport.height);

      if (previousHeight.current && Math.abs(previousHeight.current - currentHeight) > 100) {
        if (currentHeight < previousHeight.current) {
          isKeyboardOpen.current = true;
        } 
        else if (currentHeight > previousHeight.current) {
          isKeyboardOpen.current = false;
          
          setTimeout(() => {
            window.scrollTo(0, 0);
          }, 50);
        }
      }

      previousHeight.current = currentHeight;
    };

    const handleFocus = (e: FocusEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        isKeyboardOpen.current = true;
      }
    };

    const handleBlur = () => {
      setTimeout(() => {
        isKeyboardOpen.current = false;
        
        window.scrollTo(0, 0);
      }, 100);
    };

    const handleScroll = () => {
      if (!isKeyboardOpen.current && window.scrollY > 0) {
        window.scrollTo(0, 0);
      }
    };

    window.addEventListener("resize", handleViewportResize);
    document.addEventListener("focus", handleFocus, true);
    document.addEventListener("blur", handleBlur, true);
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("resize", handleViewportResize);
      document.removeEventListener("focus", handleFocus, true);
      document.removeEventListener("blur", handleBlur, true);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);
}

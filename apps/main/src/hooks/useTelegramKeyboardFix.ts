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
            document.body.scrollTo(0, 0);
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
        
        document.body.scrollTo(0, 0);
      }, 100);
    };

    const handleScroll = () => {
      if (!isKeyboardOpen.current && document.body.scrollHeight > 0) {
        document.body.scrollTo(0, 0);
      }
    };

    document.addEventListener("resize", handleViewportResize);
    document.addEventListener("focus", handleFocus, true);
    document.addEventListener("blur", handleBlur, true);
    document.addEventListener("scroll", handleScroll);

    return () => {
      document.removeEventListener("resize", handleViewportResize);
      document.removeEventListener("focus", handleFocus, true);
      document.removeEventListener("blur", handleBlur, true);
      document.removeEventListener("scroll", handleScroll);
    };
  }, []);
}

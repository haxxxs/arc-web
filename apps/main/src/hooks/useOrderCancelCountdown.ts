import { useEffect, useRef, useState } from "react";

export const useOrderCancelCountdown = (remainingTime: number) => {
  const timer = useRef<NodeJS.Timeout | null>(null);
  const [time, setTime] = useState<number>(remainingTime);
  const [timerData, setTimerData] = useState<string[]>([]);

  useEffect(() => {
    if (time > 0) {
      timer.current = setTimeout(() => {
        setTime((t) => t - 1);
      }, 1000);

      const minutes: number | string = Math.floor(time / 60);
      let seconds: number | string = time % 60;
      if (seconds < 10) seconds = `0${seconds}`;
      setTimerData([minutes.toString(), seconds.toString()]);
    } else if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [time]);

  return { time, timerData };
};

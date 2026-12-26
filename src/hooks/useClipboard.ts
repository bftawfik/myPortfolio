import { useCallback, useEffect, useRef, useState } from "react";
import { tryCatchOption } from "../fp/option";

export const useClipboard = (resetDelayMs = 2200) => {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearPendingTimer, [clearPendingTimer]);

  const copy = useCallback(
    (value: string) => {
      tryCatchOption(() => navigator.clipboard?.writeText(value));
      setCopiedText(value);
      clearPendingTimer();
      timerRef.current = window.setTimeout(() => {
        setCopiedText(null);
        timerRef.current = null;
      }, resetDelayMs);
    },
    [clearPendingTimer, resetDelayMs],
  );

  return { copiedText, copy } as const;
};

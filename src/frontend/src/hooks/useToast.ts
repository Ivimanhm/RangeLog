import { useCallback, useEffect, useState } from "preact/hooks";
export function useToast() {
  const [notice, setNotice] = useState({ message: "", id: 0 });
  const setToast = useCallback((message: string) => {
    setNotice((current) => ({ message, id: current.id + 1 }));
  }, []);
  useEffect(() => {
    if (!notice.message) return;
    const t = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(t);
  }, [notice, setToast]);

  return { toast: notice.message, toastId: notice.id, setToast };
}

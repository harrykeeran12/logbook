import {
  useEffect,
  useState,
  useCallback,
  createContext,
  useContext,
} from "react";
import type { ReactNode } from "react";

interface ToastMessage {
  id: number;
  text: string;
  type: "success" | "error";
}

interface ToastCtx {
  show: (text: string, type?: "success" | "error") => void;
}

const ToastContext = createContext<ToastCtx>({ show: () => {} });

let nextId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const show = useCallback(
    (text: string, type: "success" | "error" = "success") => {
      const id = nextId++;
      setToasts((prev) => [...prev, { id, text, type }]);
    },
    [],
  );

  const remove = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2"
        role="status"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDone={remove} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({
  toast,
  onDone,
}: {
  toast: ToastMessage;
  onDone: (id: number) => void;
}) {
  useEffect(() => {
    const timer = setTimeout(() => onDone(toast.id), 3000);
    return () => clearTimeout(timer);
  }, [toast.id, onDone]);

  return (
    <div
      className={`px-4 py-2 rounded shadow-lg text-white transition-all ${
        toast.type === "success" ? "bg-green-600" : "bg-red-600"
      }`}
    >
      {toast.text}
    </div>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

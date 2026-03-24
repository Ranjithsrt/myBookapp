import React, { createContext, useContext, useState, useCallback } from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";
import { X } from "lucide-react";

const ToastContext = createContext(null);

let toastFn = () => {};

export const toast = (title, description, type = "info") => {
  toastFn(title, description, type);
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((title, description, type = "info") => {
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2, 11);
    setToasts((prev) => [...prev, { id, title, description, type }]);
  }, []);

  toastFn = showToast;

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      <ToastPrimitive.Provider swipeDirection="right">
        {children}
        {toasts.map(({ id, title, description, type }) => (
          <ToastPrimitive.Root
            key={id}
            onOpenChange={(open) => !open && removeToast(id)}
            className={`
              bg-white dark:bg-gray-800 border-l-4 p-4 shadow-lg rounded-lg
              flex items-start justify-between gap-4 animate-in slide-in-from-right-full
              ${type === "error" ? "border-red-500" : type === "success" ? "border-green-500" : "border-blue-500"}
            `}
          >
            <div className="flex-1">
              <ToastPrimitive.Title className="font-bold text-sm dark:text-white">
                {title}
              </ToastPrimitive.Title>
              {description && (
                <ToastPrimitive.Description className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {description}
                </ToastPrimitive.Description>
              )}
            </div>
            <ToastPrimitive.Close className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
              <X size={18} />
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        ))}
        <ToastPrimitive.Viewport className="fixed bottom-0 right-0 flex flex-col p-6 gap-2 w-full max-w-sm z-[100] outline-none" />
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};

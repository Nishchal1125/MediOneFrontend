/* eslint-disable no-unused-vars */
"use client";
import React, { createContext, useContext, useState } from "react";
import { Toast, ToastContainer } from "react-bootstrap";

type ToastType = "success" | "error" | "info" | "warning" | "dark";

interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

type ToastContextType = {
  showToast: (message: string, type?: ToastType) => void;
};

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (message: string, type: ToastType = "dark") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const getBg = (type: ToastType) => {
    switch (type) {
      case "success":
        return "success";
      case "error":
        return "danger";
      case "dark":
        return "dark";
      case "info":
        return "primary";
      case "warning":
        return "warning";
      default:
        return "primary";
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toasts.length > 0 && (
        <ToastContainer
          style={{
            position: "fixed",
            bottom: "20px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 1060,
          }}
        >
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              bg={getBg(toast.type)}
              onClose={() =>
                setToasts((prev) => prev.filter((t) => t.id !== toast.id))
              }
              autohide
              delay={3000}
              className="mb-2"
            >
              <Toast.Body className="text-white text-center">
                {toast.message}
              </Toast.Body>
            </Toast>
          ))}
        </ToastContainer>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context.showToast;
};

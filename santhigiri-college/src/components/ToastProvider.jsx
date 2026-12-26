import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((type, text) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const notify = {
    success: (text) => showToast('success', text),
    error: (text) => showToast('danger', text),
    info: (text) => showToast('primary', text),
    warning: (text) => showToast('warning', text),
  };

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div
        className="toast-container position-fixed top-0 end-0 p-3"
        style={{ zIndex: 1090 }}
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`toast show align-items-center text-bg-${t.type} border-0 mb-2 shadow-sm`}
            role="alert"
          >
            <div className="d-flex">
              <div className="toast-body small fw-medium">{t.text}</div>
              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                aria-label="Close"
                onClick={() =>
                  setToasts((prev) => prev.filter((item) => item.id !== t.id))
                }
              />
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

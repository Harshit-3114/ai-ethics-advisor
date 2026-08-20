import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

let toastId = 0;
const listeners = new Set();
let toastQueue = [];

/* Global API — call from anywhere */
export const toast = {
  success: (msg) => pushToast(msg, 'success'),
  error: (msg) => pushToast(msg, 'error'),
  info: (msg) => pushToast(msg, 'info'),
};

function pushToast(message, type) {
  const id = ++toastId;
  const item = { id, message, type };
  toastQueue = [...toastQueue, item];
  listeners.forEach(fn => fn([...toastQueue]));
  setTimeout(() => {
    toastQueue = toastQueue.filter(t => t.id !== id);
    listeners.forEach(fn => fn([...toastQueue]));
  }, 3200);
}

const ICONS = { success: 'check_circle', error: 'error', info: 'info' };
const COLORS = {
  success: { bg: 'rgba(34,197,94,0.12)', border: 'rgba(34,197,94,0.4)', text: '#22c55e' },
  error:   { bg: 'var(--error-container)', border: 'var(--error)', text: 'var(--error)' },
  info:    { bg: 'var(--surface-container-high)', border: 'var(--primary)', text: 'var(--primary)' },
};

const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    listeners.add(setToasts);
    return () => listeners.delete(setToasts);
  }, []);

  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-2 pointer-events-none" style={{ maxWidth: '360px' }}>
      <AnimatePresence>
        {toasts.map(t => {
          const c = COLORS[t.type] || COLORS.info;
          return (
            <motion.div key={t.id}
              className="pointer-events-auto px-4 py-3 rounded-xl flex items-center gap-3 shadow-lg"
              style={{ background: c.bg, border: `1px solid ${c.border}` }}
              initial={{ x: 80, opacity: 0, scale: 0.85 }}
              animate={{ x: 0, opacity: 1, scale: 1 }}
              exit={{ x: 80, opacity: 0, scale: 0.85 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}>
              <span className="material-symbols-outlined text-lg" style={{ color: c.text }}>{ICONS[t.type]}</span>
              <p className="text-sm font-semibold flex-1" style={{ color: c.text }}>{t.message}</p>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default ToastContainer;

import { Fragment, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "./Button";
import { useReducedMotion } from "../utils/helpers";

export const Modal = ({ isOpen, onClose, title, children, size = "md", className = "" }) => {
  const reduceMotion = useReducedMotion();
  const overlayRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => { if (e.key === "Escape") onClose(); };
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  const sizes = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-4xl", full: "max-w-[90vw]" };

  return (
    <AnimatePresence>
      {isOpen && (
        <Fragment>
          <motion.div
            ref={overlayRef}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={onClose}
            role="presentation"
          />
          <motion.div
            ref={contentRef}
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${className}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? "modal-title" : undefined}
          >
            <motion.div
              className={`w-full ${sizes[size]} bg-surfaceWhite border border-border rounded-2xl shadow-2xl overflow-hidden`}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: reduceMotion ? 0 : 0.25, type: "spring", damping: 25 }}
              onClick={(e) => e.stopPropagation()}
            >
              {(title || onClose) && (
                <div className="flex items-center justify-between p-5 border-b border-border">
                  {title && <h2 id="modal-title" className="font-display text-xl font-medium text-textPrimary">{title}</h2>}
                  {onClose && (
                    <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close modal">
                      <X className="w-5 h-5" />
                    </Button>
                  )}
                </div>
              )}
              <div className="p-5 max-h-[70vh] overflow-y-auto">{children}</div>
            </motion.div>
          </motion.div>
        </Fragment>
      )}
    </AnimatePresence>
  );
};

export const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = "Confirm", variant = "primary", loading = false }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
    <div className="text-textSecondary mb-6">{message}</div>
    <div className="flex justify-end gap-3">
      <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
      <Button variant={variant} onClick={onConfirm} loading={loading}>{confirmText}</Button>
    </div>
  </Modal>
);

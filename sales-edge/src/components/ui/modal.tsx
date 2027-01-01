'use client';
import { useEffect, useCallback, ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /**
   * Desliga o Esc e o clique no backdrop enquanto outro modal está por cima.
   * O listener é registrado em `document`, então um modal aberto sobre outro
   * fecha os DOIS com um único Esc — e o de baixo leva junto o formulário
   * preenchido. Ser irmão no JSX não protege; só não escutar protege.
   */
  closeOnEsc?: boolean;
}

export function Modal({ open, onClose, children, closeOnEsc = true }: ModalProps) {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    if (open && closeOnEsc) document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, closeOnEsc, handleKeyDown]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 z-[200] flex justify-center items-center"
      onClick={(e) => { if (closeOnEsc && e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl w-[680px] max-w-[95vw] max-h-[85vh] overflow-y-auto p-7">
        {children}
      </div>
    </div>
  );
}

'use client';
import { Modal } from '@/components/ui/modal';

interface Props {
  open: boolean;
  name: string;
  /** O que está sendo excluído, com artigo (padrão: "o lead"). */
  item?: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({ open, name, item = 'o lead', onConfirm, onClose }: Props) {
  return (
    <Modal open={open} onClose={onClose}>
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-lg font-bold">Confirmar Exclusão</h2>
        <button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] text-2xl">&times;</button>
      </div>
      <div className="text-center">
        <p className="text-[15px] text-[var(--text-secondary)] mb-5 leading-relaxed">
          Tem certeza que deseja excluir {item} <strong>&quot;{name}&quot;</strong>?<br />Esta ação não pode ser desfeita.
        </p>
        <div className="flex gap-2 justify-center">
          <button onClick={onConfirm} className="px-4 py-2 rounded-lg bg-[var(--accent-red)] text-white text-[13px] hover:opacity-90">Sim, Excluir</button>
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] text-[13px] hover:bg-[var(--bg-hover)]">Cancelar</button>
        </div>
      </div>
    </Modal>
  );
}

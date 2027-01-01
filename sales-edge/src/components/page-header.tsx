'use client';

interface Props {
  title: string;
  children?: React.ReactNode;
}

/**
 * Cabeçalho de página: título + ações próprias da tela (children). Os botões de
 * O rótulo de data pode representar um período selecionado.
 * usava e poluíam o topo de toda tela.
 */
export function PageHeader({ title, children }: Props) {
  return (
    <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {children && <div className="flex gap-2 items-center flex-wrap">{children}</div>}
    </div>
  );
}

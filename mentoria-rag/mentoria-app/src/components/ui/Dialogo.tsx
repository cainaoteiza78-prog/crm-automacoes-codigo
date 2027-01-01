'use client'

/**
 * Diálogos do próprio app no lugar de window.confirm / prompt / alert.
 *
 * API imperativa (promessa), pra trocar a chamada nativa sem mexer no fluxo:
 *
 *   if (!(await confirmar({ titulo: 'Apagar o projeto?', perigo: true }))) return
 *   const nome = await pedirTexto({ titulo: 'Renomear', valor: atual })  // null = cancelou
 *   await avisar('Erro ao salvar')
 *
 * O <DialogoHost /> fica montado uma vez no ClientLayout; as funções empurram
 * o pedido pra fila dele. Um diálogo por vez, na ordem em que foram pedidos.
 */

import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Info } from 'lucide-react'
import clsx from 'clsx'

interface Base {
  titulo: string
  mensagem?: string
}

export interface OpcoesConfirmar extends Base {
  /** Texto do botão de confirmar (padrão "Confirmar"). */
  confirmar?: string
  cancelar?: string
  /** Ação destrutiva: botão vermelho. */
  perigo?: boolean
}

export interface OpcoesTexto extends Base {
  valor?: string
  placeholder?: string
  confirmar?: string
  /** Mínimo de caracteres (sem espaços nas pontas) pra liberar o botão. */
  minimo?: number
  multilinha?: boolean
}

type Pedido =
  | { tipo: 'confirmar'; op: OpcoesConfirmar; resolver: (v: boolean) => void }
  | { tipo: 'texto'; op: OpcoesTexto; resolver: (v: string | null) => void }
  | { tipo: 'aviso'; op: Base; resolver: () => void }

let empurrar: ((p: Pedido) => void) | null = null

function enfileirar(p: Pedido) {
  if (empurrar) empurrar(p)
  // Sem host montado (não deveria acontecer): não trava o fluxo.
  else if (p.tipo === 'confirmar') p.resolver(false)
  else if (p.tipo === 'texto') p.resolver(null)
  else p.resolver()
}

export function confirmar(op: OpcoesConfirmar): Promise<boolean> {
  return new Promise(resolver => enfileirar({ tipo: 'confirmar', op, resolver }))
}

export function pedirTexto(op: OpcoesTexto): Promise<string | null> {
  return new Promise(resolver => enfileirar({ tipo: 'texto', op, resolver }))
}

export function avisar(op: Base | string): Promise<void> {
  const base = typeof op === 'string' ? { titulo: op } : op
  return new Promise(resolver => enfileirar({ tipo: 'aviso', op: base, resolver }))
}

export function DialogoHost() {
  const [fila, setFila] = useState<Pedido[]>([])

  useEffect(() => {
    empurrar = p => setFila(f => [...f, p])
    return () => {
      empurrar = null
    }
  }, [])

  const atual = fila[0]
  if (!atual) return null

  const fechar = (resultado: boolean | string | null) => {
    if (atual.tipo === 'confirmar') atual.resolver(resultado === true)
    else if (atual.tipo === 'texto') atual.resolver(typeof resultado === 'string' ? resultado : null)
    else atual.resolver()
    setFila(f => f.slice(1))
  }

  // key: remonta a cada pedido (zera o campo de texto e o foco).
  return <Painel key={fila.length + atual.op.titulo} pedido={atual} fechar={fechar} />
}

function Painel({ pedido, fechar }: { pedido: Pedido; fechar: (r: boolean | string | null) => void }) {
  const [texto, setTexto] = useState(pedido.tipo === 'texto' ? pedido.op.valor ?? '' : '')
  const campoRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const okRef = useRef<HTMLButtonElement>(null)

  const perigo = pedido.tipo === 'confirmar' && !!pedido.op.perigo
  const minimo = pedido.tipo === 'texto' ? pedido.op.minimo ?? 1 : 0
  const bloqueado = pedido.tipo === 'texto' && texto.trim().length < minimo

  const ok = () => {
    if (bloqueado) return
    fechar(pedido.tipo === 'texto' ? texto.trim() : true)
  }
  const cancelar = () => fechar(pedido.tipo === 'texto' ? null : false)

  useEffect(() => {
    if (pedido.tipo === 'texto') {
      campoRef.current?.focus()
      campoRef.current?.select()
    } else okRef.current?.focus()

    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        cancelar()
      }
    }
    document.addEventListener('keydown', tecla)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', tecla)
      document.body.style.overflow = overflow
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const rotuloOk =
    pedido.tipo === 'aviso' ? 'Entendi' : pedido.op.confirmar ?? (pedido.tipo === 'texto' ? 'Salvar' : 'Confirmar')
  const rotuloCancelar = pedido.tipo === 'confirmar' ? pedido.op.cancelar ?? 'Cancelar' : 'Cancelar'
  const Icone = perigo ? AlertTriangle : Info

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm"
      onMouseDown={e => {
        if (e.target === e.currentTarget) cancelar()
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialogo-titulo"
        onSubmit={e => {
          e.preventDefault()
          ok()
        }}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-bg-primary p-5 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.7)]"
      >
        <div className="flex items-start gap-3">
          <span
            className={clsx(
              'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
              perigo ? 'bg-red/15 text-red' : 'bg-accent/15 text-accent-light',
            )}
          >
            <Icone className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0 flex-1 pt-1">
            <h2 id="dialogo-titulo" className="text-[15px] font-semibold leading-snug text-text-primary">
              {pedido.op.titulo}
            </h2>
            {pedido.op.mensagem && (
              <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-text-secondary">{pedido.op.mensagem}</p>
            )}
          </div>
        </div>

        {pedido.tipo === 'texto' &&
          (pedido.op.multilinha ? (
            <textarea
              ref={campoRef}
              value={texto}
              onChange={e => setTexto(e.target.value)}
              placeholder={pedido.op.placeholder}
              rows={4}
              className="mt-4 w-full rounded-lg border border-border bg-bg-card px-3 py-2.5 text-[14px] text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          ) : (
            <input
              ref={campoRef}
              value={texto}
              onChange={e => setTexto(e.target.value)}
              placeholder={pedido.op.placeholder}
              className="mt-4 h-11 w-full rounded-lg border border-border bg-bg-card px-3 text-[14px] text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          ))}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {pedido.tipo !== 'aviso' && (
            <button
              type="button"
              onClick={cancelar}
              className="min-h-11 rounded-xl px-4 py-2.5 text-sm font-medium text-text-secondary transition hover:bg-bg-hover hover:text-text-primary"
            >
              {rotuloCancelar}
            </button>
          )}
          <button
            ref={okRef}
            type="submit"
            disabled={bloqueado}
            className={clsx(
              'min-h-11 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition disabled:opacity-50',
              perigo ? 'bg-red hover:bg-red/85' : 'bg-accent hover:bg-accent-dark',
            )}
          >
            {rotuloOk}
          </button>
        </div>
      </form>
    </div>
  )
}

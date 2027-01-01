'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Users, Instagram, Calendar, AlertCircle } from 'lucide-react'
import type { MentoradoProfile } from '@/types/mentorado'
import { getFaseColor } from '@/types/mentorado'

export default function MentoradosPage() {
  const router = useRouter()
  const [mentorados, setMentorados] = useState<MentoradoProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterFase, setFilterFase] = useState<string>('all')

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/mentorados')
        if (res.ok) {
          const data = await res.json()
          setMentorados(data)
        }
      } catch {
        // silently fail
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = mentorados.filter(m => {
    const matchSearch = m.nome.toLowerCase().includes(search.toLowerCase()) ||
      (m.email || '').toLowerCase().includes(search.toLowerCase()) ||
      (m.codigoAcesso || '').includes(search.trim()) ||
      m.instagram.toLowerCase().includes(search.toLowerCase())
    const matchFase = filterFase === 'all' || m.fase === filterFase
    return matchSearch && matchFase
  })

  const fases = [...new Set(mentorados.map(m => m.fase))].sort()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-text-muted text-sm">Carregando mentorados...</div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header editorial */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl text-text-primary leading-none">
            <span className="font-serif-italic">Mentorados</span>
          </h1>
        </div>
        <Users className="w-6 h-6 text-accent-light/50 hidden sm:block pb-2" />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Buscar por nome, email ou Instagram..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-bg-card border border-border rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50"
          />
        </div>
        <select
          value={filterFase}
          onChange={e => setFilterFase(e.target.value)}
          className="px-4 py-2.5 bg-bg-card border border-border rounded-xl text-sm text-text-primary focus:outline-none focus:border-accent/50"
        >
          <option value="all">Todas as fases</option>
          {fases.map(f => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-bg-card border border-border rounded-2xl">
          <AlertCircle className="w-10 h-10 text-text-muted mx-auto mb-3" />
          <p className="text-text-muted">Nenhum mentorado encontrado</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(m => (
            <button
              key={m.id}
              onClick={() => router.push(`/mentorados/${m.id}`)}
              className="text-left bg-bg-card border border-border rounded-2xl p-5 hover:border-accent/40 hover:shadow-lg hover:shadow-accent/5 transition-all duration-200 group"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-accent/15 flex items-center justify-center text-accent-light font-semibold text-sm">
                    {m.nome.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-text-primary group-hover:text-accent-light transition-colors truncate">
                      {m.nome}
                    </h3>
                    <p className="text-xs text-text-muted truncate">{m.email || '—'}</p>
                    {m.codigoAcesso && (
                      <p className="text-[10px] font-mono text-text-muted/80">cód. {m.codigoAcesso}</p>
                    )}
                  </div>
                </div>
                <span className={`inline-flex shrink-0 items-center px-2 py-0.5 rounded-full text-[10px] font-medium border ${getFaseColor(m.fase)}`}>
                  {m.fase}
                </span>
              </div>

              <div className="space-y-2 mt-4">
                {m.instagram && (
                  <div className="flex items-center gap-2 text-xs text-text-secondary">
                    <Instagram className="w-3.5 h-3.5" />
                    @{m.instagram.replace('@', '')}
                  </div>
                )}
                {m.dataInicioMentoria && (
                  <div className="flex items-center gap-2 text-xs text-text-secondary">
                    <Calendar className="w-3.5 h-3.5" />
                    Início: {new Date(m.dataInicioMentoria).toLocaleDateString('pt-BR')}
                  </div>
                )}
              </div>

              {!m.ativo && (
                <div className="mt-3 px-2 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-[10px] text-red-400 text-center">
                  Inativo
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

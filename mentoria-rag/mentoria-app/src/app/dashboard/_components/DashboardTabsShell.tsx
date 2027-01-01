'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, FileText } from 'lucide-react'

interface Props {
  /**
   * Mantido na assinatura por compat com chamadas existentes; hoje as duas
   * sub-abas (Dashboard e Relatórios diários) estão disponíveis para todo
   * o staff (admin/mentor/cs/cx). Se algum dia uma sub-aba virar admin-only,
   * usa essa flag pra esconder.
   */
  isAdminLike?: boolean
}

type SubTab = {
  href: string
  label: string
  Icon: typeof LayoutDashboard
  /** Caminhos adicionais que ainda contam como "esta aba ativa". */
  matchPrefixes?: string[]
}

const TABS: SubTab[] = [
  { href: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { href: '/dashboard/relatorios-diarios', label: 'Relatórios diários', Icon: FileText },
]

export function DashboardTabsShell(_props: Props = {}) {
  const pathname = usePathname()

  const isActive = (tab: SubTab) => {
    if (tab.href === '/dashboard') {
      // Dashboard "raiz" só ativa quando o pathname é exatamente /dashboard.
      // Qualquer /dashboard/<subrota> ativa a aba correspondente.
      return pathname === '/dashboard'
    }
    return pathname === tab.href || pathname.startsWith(tab.href + '/')
  }

  return (
    <div className="flex items-center justify-between gap-3 mb-6 border-b border-border">
      <div className="flex gap-0">
        {TABS.map(tab => {
          const active = isActive(tab)
          const { Icon } = tab
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`relative inline-flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors ${
                active ? 'text-text-primary' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              <Icon
                size={15}
                className={active ? 'text-accent-light' : ''}
              />
              {tab.label}
              <span
                className={`pointer-events-none absolute left-0 right-0 -bottom-px h-[2px] transition-all ${
                  active ? 'bg-accent-light' : 'bg-transparent'
                }`}
              />
            </Link>
          )
        })}
      </div>
    </div>
  )
}

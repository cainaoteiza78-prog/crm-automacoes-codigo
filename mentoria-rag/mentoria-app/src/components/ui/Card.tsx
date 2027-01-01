import clsx from 'clsx'

interface CardProps {
  children: React.ReactNode
  className?: string
  title?: string
  description?: string
}

export function Card({ children, className, title, description }: CardProps) {
  return (
    <div className={clsx('bg-bg-card border border-border rounded-2xl p-6', className)}>
      {title && (
        <div className="mb-5">
          <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
          {description && <p className="text-sm text-text-secondary mt-1">{description}</p>}
        </div>
      )}
      {children}
    </div>
  )
}

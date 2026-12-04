import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description: string
  extra?: ReactNode
}

export type { PageHeaderProps }

export default function PageHeader({ title, description, extra }: PageHeaderProps) {
  return (
    <header className="page-header">
      <h1 className="page-title">{title}</h1>
      <p className="page-desc">{description}</p>
      {extra && <div className="page-header-extra">{extra}</div>}
    </header>
  )
}

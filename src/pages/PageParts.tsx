import type { ReactNode } from 'react'
import { Badge, Button, Icon, type IconName } from '../components/ui'

export function PageHeader({ eyebrow, title, description, aside }: { eyebrow: string; title: string; description?: string; aside?: ReactNode }) {
  return <header className="content-page-header"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>{aside}</header>
}

export function EmptyState({ icon, title, detail, action, onAction, badge }: { icon: IconName; title: string; detail: string; action?: string; onAction?: () => void; badge?: string }) {
  return <section className="empty-state" aria-label={title}><div className="empty-icon"><Icon name={icon} size={23} /></div>{badge && <Badge tone="neutral">{badge}</Badge>}<h2>{title}</h2><p>{detail}</p>{action && onAction && <Button variant="secondary" onClick={onAction}>{action}<Icon name="arrow" size={16} /></Button>}</section>
}

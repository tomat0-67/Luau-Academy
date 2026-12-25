import { Badge, Card, Icon } from '../components/ui'
import { getAchievements } from '../progression/achievements'
import { readProgress } from '../progression/store'
import { PageHeader } from './PageParts'

export function AchievementsPage() {
  const achievements = getAchievements(readProgress())
  const unlocked = achievements.filter((item) => item.unlockedAt).length
  return <div className="content-page"><PageHeader eyebrow="APPRENTISSAGE" title="Succès" description="Les succès se débloquent grâce à tes activités validées sur cet appareil." aside={<Badge tone="neutral">{unlocked} / {achievements.length} débloqués</Badge>} />
    <div className="achievement-page-list">{achievements.map((item) => <Card as="article" className="achievement-page-card" key={item.id}><span className="achievement-mark"><Icon name="trophy" /></span>
      <div><h2>{item.title}</h2><p>{item.detail}</p></div><Badge tone={item.unlockedAt ? 'green' : 'neutral'}>{item.unlockedAt ? 'Débloqué' : 'À débloquer'}</Badge>
    </Card>)}</div>
  </div>
}

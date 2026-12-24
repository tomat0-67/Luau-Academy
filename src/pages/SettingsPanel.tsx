import { useState } from 'react'
import { Icon, Tabs } from '../components/ui'

export type Theme = 'dark' | 'light'
export type SettingsPanelProps = { theme: Theme; onThemeChange: (theme: Theme) => void; reducedMotion: boolean; onReducedMotionChange: (value: boolean) => void }

export function SettingsPanel({ theme, onThemeChange, reducedMotion, onReducedMotionChange }: SettingsPanelProps) {
  const [tab, setTab] = useState<'appearance' | 'accessibility'>('appearance')
  return <>
    <Tabs label="Catégories des paramètres" selected={tab} onSelect={(value) => setTab(value as 'appearance' | 'accessibility')} tabs={[{ id: 'appearance', label: 'Apparence' }, { id: 'accessibility', label: 'Accessibilité' }]} />
    {tab === 'appearance' ? <section className="settings-section" id="panel-appearance" role="tabpanel" aria-labelledby="tab-appearance" tabIndex={0}><div><h3>Thème</h3><p>Choisis les couleurs de l’interface.</p></div><div className="theme-options" role="radiogroup" aria-label="Thème de l’application">{([['dark', 'Sombre', 'moon'], ['light', 'Clair', 'sun']] as const).map(([value, label, icon]) => <button key={value} type="button" role="radio" aria-checked={theme === value} className={`theme-option ${theme === value ? 'is-selected' : ''}`} onClick={() => onThemeChange(value)}><Icon name={icon} /><span>{label}</span>{theme === value && <Icon className="theme-check" name="check" size={17} />}</button>)}</div></section> : <section className="settings-section" id="panel-accessibility" role="tabpanel" aria-labelledby="tab-accessibility" tabIndex={0}><div><h3>Animations</h3><p>Réduis les transitions et mouvements dans l’interface.</p></div><label className="switch-row"><span>Réduire les animations</span><input checked={reducedMotion} onChange={(event) => onReducedMotionChange(event.target.checked)} type="checkbox" /><span className="switch-track" aria-hidden="true" /></label></section>}
    <p className="settings-note">Les préférences sont enregistrées localement sur cet appareil.</p>
  </>
}

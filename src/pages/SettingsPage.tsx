import { StoragePanel } from '../storage/StoragePanel'
import { PageHeader } from './PageParts'
import { SettingsPanel, type SettingsPanelProps } from './SettingsPanel'

export function SettingsPage(props: SettingsPanelProps) {
  return <div className="content-page"><PageHeader eyebrow="APPLICATION" title="Paramètres" description="Préférences d’apparence et de confort de lecture." /><div className="settings-page-panel"><SettingsPanel {...props} /></div><div className="settings-page-panel"><StoragePanel /></div></div>
}

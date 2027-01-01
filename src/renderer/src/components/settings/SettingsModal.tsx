import { useEffect, useState } from 'react'
import {
  ArchiveRestore,
  Check,
  BookOpen,
  Github,
  Cloud,
  Coffee,
  Database,
  Eye,
  EyeOff,
  Feather,
  HardDrive,
  Info,
  KeyRound,
  Laptop,
  Loader2,
  Moon,
  Palette,
  Plus,
  RefreshCw,
  Sparkles,
  Sun,
  Trash2,
  Type,
  Wifi
} from 'lucide-react'
import type { AccentColor, AiCategory, AiProtocol, AiProvider, ThemeMode } from '@shared/types'
import { LOCAL_PROVIDER_PRESETS } from '@shared/defaults'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n'
import { Modal, Switch } from '../ui/Modal'
import { AppIcon } from '../AppIcon'
import { UsageGuide } from '../help/UsageGuide'
import { GUIDE_GITHUB_URL, GUIDE_KOFI_URL } from '../help/guideContent'
import { Field } from '../ui/Form'

type SettingsTab = 'general' | 'editor' | 'ai' | 'backups' | 'about'

const TABS: Array<{ id: SettingsTab; labelKey: string; icon: typeof Palette }> = [
  { id: 'general', labelKey: 'settings.tab.general', icon: Palette },
  { id: 'editor', labelKey: 'settings.tab.editor', icon: Type },
  { id: 'ai', labelKey: 'settings.tab.ai', icon: Sparkles },
  { id: 'backups', labelKey: 'settings.tab.backups', icon: Database },
  { id: 'about', labelKey: 'settings.tab.about', icon: Info }
]

const ACCENT_COLORS: Array<{ id: AccentColor; labelKey: string; color: string }> = [
  { id: 'amber', labelKey: 'settings.accent.amber', color: '#d7a667' },
  { id: 'rose', labelKey: 'settings.accent.rose', color: '#d18782' },
  { id: 'sage', labelKey: 'settings.accent.sage', color: '#93b494' },
  { id: 'ocean', labelKey: 'settings.accent.ocean', color: '#82aacb' },
  { id: 'violet', labelKey: 'settings.accent.violet', color: '#b39ed0' },
  { id: 'graphite', labelKey: 'settings.accent.graphite', color: '#a9a59c' }
]

const FONT_FAMILIES = [
  { id: 'serif' as const, label: 'Newsreader', family: "'Newsreader Variable', Georgia, serif" },
  { id: 'sans' as const, label: 'Manrope', family: "'Manrope Variable', sans-serif" },
  { id: 'mono' as const, label: 'JetBrains Mono', family: "'JetBrains Mono Variable', monospace" }
]

function makeProvider(presetIndex = 0): AiProvider {
  const preset = LOCAL_PROVIDER_PRESETS[presetIndex] || LOCAL_PROVIDER_PRESETS[0]
  return {
    ...preset,
    id: `provider_${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`,
    apiKey: '',
    hasApiKey: false,
    clearApiKey: false
  }
}

function ProviderPanel({
  provider,
  onNotify
}: {
  provider: AiProvider
  onNotify: (message: string, tone: 'info' | 'success' | 'error') => void
}) {
  const replaceProvider = useAppStore((state) => state.replaceProvider)
  const removeProvider = useAppStore((state) => state.removeProvider)
  const t = useT()
  const updateSettings = useAppStore((state) => state.updateSettings)
  const settings = useAppStore((state) => state.settings)
  const pushToast = useAppStore((state) => state.pushToast)
  const [testing, setTesting] = useState(false)
  const [modelsLoading, setModelsLoading] = useState(false)
  const [models, setModels] = useState<string[]>([])
  const [showKey, setShowKey] = useState(false)

  const patch = (values: Partial<AiProvider>): void => {
    replaceProvider({ ...provider, ...values, clearApiKey: values.clearApiKey ?? provider.clearApiKey })
  }

  const test = async (): Promise<void> => {
    setTesting(true)
    try {
      const result = await window.novelcraft.testProvider(provider.id, provider)
      if (result.ok) {
        onNotify(result.message || 'Conexión correcta.', 'success')
        if (result.models?.length) setModels(result.models)
      } else {
        onNotify(result.message || 'No se pudo conectar.', 'error')
      }
    } catch (error) {
      onNotify(error instanceof Error ? error.message : String(error), 'error')
    } finally {
      setTesting(false)
    }
  }

  const discover = async (): Promise<void> => {
    setModelsLoading(true)
    try {
      const result = await window.novelcraft.listModels(provider.id)
      setModels(result)
      if (!result.length) onNotify('El proveedor no devolvió modelos. Revisa la URL y la conexión.', 'info')
      else if (!result.includes(provider.model)) patch({ model: result[0] })
      else onNotify(`${result.length} modelos disponibles.`, 'success')
    } catch (error) {
      onNotify(error instanceof Error ? error.message : String(error), 'error')
    } finally {
      setModelsLoading(false)
    }
  }

  return (
    <div className="provider-editor">
      <div className="provider-editor-head">
        <div>
          <div className="card-eyebrow">{provider.category === 'local' ? t('settings.provider.local') : t('settings.provider.cloud')}</div>
          <input
            className="provider-name-input"
            value={provider.name}
            onChange={(event) => patch({ name: event.target.value })}
            placeholder={t('settings.provider.namePlaceholder')}
          />
        </div>
        <div className="row">
          <button className="btn sm" onClick={() => void test()} disabled={testing}>
            {testing ? <Loader2 size={12} style={{ animation: 'spin 800ms linear infinite' }} /> : <Wifi size={12} />}
            {t('settings.provider.test')}
          </button>
          <button
            className="icon-btn sm danger"
            title={t('settings.provider.remove')}
            onClick={() => {
              removeProvider(provider.id)
              onNotify('Proveedor eliminado.', 'info')
            }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      <div className="field-row">
        <Field label={t('settings.provider.protocol')}>
          <select className="select sm" value={provider.protocol} onChange={(event) => patch({ protocol: event.target.value as AiProtocol })}>
            <option value="openai">OpenAI compatible</option>
            <option value="anthropic">Anthropic</option>
            <option value="ollama">Ollama</option>
          </select>
        </Field>
        <Field label={t('settings.provider.environment')}>
          <select className="select sm" value={provider.category} onChange={(event) => patch({ category: event.target.value as AiCategory })}>
            <option value="local">{t('settings.provider.localOption')}</option>
            <option value="cloud">{t('settings.provider.cloudOption')}</option>
          </select>
        </Field>
      </div>
      <Field label={t('settings.provider.baseUrl')} className="mt-12">
        <input className="input sm mono" value={provider.baseUrl} onChange={(event) => patch({ baseUrl: event.target.value })} placeholder="http://localhost:11434" />
      </Field>
      <Field label={t('settings.provider.model')} className="mt-12">
        <div className="row">
          <input className="input sm mono grow" value={provider.model} onChange={(event) => patch({ model: event.target.value })} placeholder="llama3.2" />
          <button className="btn sm" onClick={() => void discover()} disabled={modelsLoading} title={t('settings.provider.detectModels')}>
            {modelsLoading ? <Loader2 size={12} style={{ animation: 'spin 800ms linear infinite' }} /> : <RefreshCw size={12} />}
          </button>
        </div>
        {models.length > 0 && (
          <div className="model-chips">
            {models.slice(0, 16).map((model) => (
              <button
                key={model}
                className={`model-chip ${provider.model === model ? 'active' : ''}`}
                onClick={() => patch({ model })}
              >
                {model}
              </button>
            ))}
          </div>
        )}
      </Field>
      {provider.category === 'cloud' && (
        <Field label={t('settings.provider.apiKey')} className="mt-12" hint={provider.hasApiKey ? t('settings.provider.keySaved') : t('settings.provider.keyHint')}>
          <div className="key-input-wrap">
            <KeyRound size={13} />
            <input
              className="input sm mono"
              type={showKey ? 'text' : 'password'}
              value={provider.apiKey || ''}
              onChange={(event) => patch({ apiKey: event.target.value, clearApiKey: false })}
              placeholder={provider.hasApiKey ? t('settings.provider.keyPlaceholderSaved') : 'sk-...'}
            />
            <button className="icon-btn sm" onClick={() => setShowKey(!showKey)} title={showKey ? t('settings.provider.hideKey') : t('settings.provider.showKey')}>
              {showKey ? <EyeOff size={13} /> : <Eye size={13} />}
            </button>
          </div>
          {provider.hasApiKey && (
            <button
              className="text-link mt-8"
              onClick={() => {
                patch({ apiKey: '', clearApiKey: true })
                onNotify('La clave se eliminará al guardar los ajustes.', 'info')
              }}
            >
              {t('settings.provider.removeKey')}
            </button>
          )}
        </Field>
      )}
      <div className="field-row mt-12">
        <Field label={`${t('settings.provider.temperature')} · ${provider.temperature.toFixed(2)}`}>
          <input
            className="range"
            type="range"
            min={0}
            max={2}
            step={0.05}
            value={provider.temperature}
            onChange={(event) => patch({ temperature: Number(event.target.value) })}
          />
        </Field>
        <Field label={t('settings.provider.maxTokens')}>
          <input
            className="input sm"
            type="number"
            min={128}
            max={32000}
            step={128}
            value={provider.maxTokens}
            onChange={(event) => patch({ maxTokens: Number(event.target.value) || 2048 })}
          />
        </Field>
      </div>
      <div className="provider-use-row">
        <div>
          <strong>{t('settings.provider.use')}</strong>
          <span>{t('settings.provider.useDesc')}</span>
        </div>
        <Switch
          checked={settings.ai.activeProviderId === provider.id}
          onChange={(checked) => {
            if (checked) updateSettings((draft) => { draft.ai.activeProviderId = provider.id })
          }}
        />
      </div>
      <div className="row mt-12">
        <button className="btn sm" onClick={() => void test()} disabled={testing}>
          {testing ? <Loader2 size={12} /> : <Check size={12} />}
          {t('settings.provider.verify')}
        </button>
      </div>
    </div>
  )
}

export function SettingsModal() {
  const t = useT()
  const open = useAppStore((state) => state.settingsOpen)
  const setOpen = useAppStore((state) => state.setSettingsOpen)
  const settings = useAppStore((state) => state.settings)
  const project = useAppStore((state) => state.project)
  const updateSettings = useAppStore((state) => state.updateSettings)
  const saveSettingsNow = useAppStore((state) => state.saveSettingsNow)
  const settingsDirty = useAppStore((state) => state.settingsDirty)
  const appInfo = useAppStore((state) => state.appInfo)
  const setSnapshotsOpen = useAppStore((state) => state.setSnapshotsOpen)
  const setBackupManagerOpen = useAppStore((state) => state.setBackupManagerOpen)
  const setTrashOpen = useAppStore((state) => state.setTrashOpen)
  const [tab, setTab] = useState<SettingsTab>('general')
  const [guideOpen, setGuideOpen] = useState(false)
  const settingsTabRequest = useAppStore((state) => state.settingsTabRequest)
  const setSettingsTabRequest = useAppStore((state) => state.setSettingsTabRequest)

  useEffect(() => {
    if (!open || !settingsTabRequest) return
    if (settingsTabRequest === 'guide') {
      setGuideOpen(true)
    } else {
      setTab(settingsTabRequest as SettingsTab)
    }
    setSettingsTabRequest(null)
  }, [open, settingsTabRequest, setSettingsTabRequest])
  const [selectedProvider, setSelectedProvider] = useState(settings.ai.activeProviderId)

  useEffect(() => {
    if (!open) return
    setSelectedProvider((current) =>
      settings.providers.some((provider) => provider.id === current)
        ? current
        : settings.ai.activeProviderId || settings.providers[0]?.id || ''
    )
  }, [open, settings.ai.activeProviderId, settings.providers])

  const selected = settings.providers.find((provider) => provider.id === selectedProvider)

  const saveNow = (): void => {
    void saveSettingsNow()
  }

  const addProvider = (): void => {
    const provider = makeProvider(settings.providers.length >= 4 ? 0 : 0)
    useAppStore.getState().replaceProvider(provider)
    setSelectedProvider(provider.id)
    useAppStore.getState().pushToast(t('settings.providerAdded'), 'info')
  }

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      size="xl"
      className="settings-modal"
      eyebrow="NovelCraft"
      title={t('settings.title')}
      subtitle={t('settings.subtitle')}
      closeOnBackdrop={!settingsDirty}
      footer={
        <>
          <span className="settings-save-state">
            {settingsDirty ? <><span className="save-dot pending" />{t('settings.saving')}</> : <><Check size={12} />{t('settings.saved')}</>}
          </span>
          <span className="grow" />
          <button
            className="btn btn-primary"
            onClick={() => {
              if (settingsDirty) void saveNow()
              setOpen(false)
            }}
          >
            {t('settings.done')}
          </button>
        </>
      }
    >
      <div className="settings-layout">
        <nav className="settings-nav">
          {TABS.map(({ id, labelKey, icon: Icon }) => (
            <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
              <Icon size={14} />
              {t(labelKey)}
            </button>
          ))}
          <div className="settings-nav-footer">
            <span>v{appInfo?.version || '1.1.0'}</span>
          </div>
        </nav>

        <div className="settings-content">
          {tab === 'general' && (
            <div className="settings-pane">
              <div className="settings-pane-head">
                <h3>{t('settings.general.title')}</h3>
                <p>{t('settings.general.subtitle')}</p>
              </div>
              <section className="settings-section">
                <div className="settings-section-title">{t('settings.theme')}</div>
                <div className="theme-options">
                  {([
                    { id: 'dark' as ThemeMode, label: t('settings.theme.dark'), icon: Moon },
                    { id: 'sepia' as ThemeMode, label: t('settings.theme.sepia'), icon: Coffee },
                    { id: 'light' as ThemeMode, label: t('settings.theme.light'), icon: Sun },
                    { id: 'system' as ThemeMode, label: t('settings.theme.system'), icon: Laptop }
                  ]).map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      className={`theme-card ${settings.general.theme === id ? 'active' : ''}`}
                      onClick={() => updateSettings((draft) => { draft.general.theme = id })}
                    >
                      <span className={`theme-preview ${id}`}>
                        <i /><i /><i />
                      </span>
                      <span><Icon size={12} />{label}</span>
                    </button>
                  ))}
                </div>
              </section>
              <section className="settings-section">
                <div className="settings-section-title">{t('settings.accent')}</div>
                <div className="accent-options">
                  {ACCENT_COLORS.map(({ id, labelKey, color }) => {
                    const active = settings.general.accentColor === id
                    const label = t(labelKey)
                    return (
                      <button
                        key={id}
                        className={`accent-card ${active ? 'active' : ''}`}
                        onClick={() => updateSettings((draft) => { draft.general.accentColor = id })}
                        aria-label={`${t('settings.accent')} ${label}`}
                        title={label}
                      >
                        <span className="accent-swatch" style={{ background: color }}>
                          {active && <Check size={12} />}
                        </span>
                        <span>{label}</span>
                      </button>
                    )
                  })}
                </div>
              </section>
              <section className="settings-section">
                <div className="setting-row">
                  <div className="setting-info">
                    <div className="setting-title">{t('settings.uiScale.title')}</div>
                    <div className="setting-desc">{t('settings.uiScale.desc')}</div>
                  </div>
                  <div className="settings-inline-control">
                    <select
                      className="select sm"
                      value={settings.general.uiScale}
                      onChange={(event) => updateSettings((draft) => { draft.general.uiScale = Number(event.target.value) || 100 })}
                    >
                      {[80, 90, 100, 110, 125, 150].map((pct) => (
                        <option key={pct} value={pct}>{pct}%</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <div className="setting-title">{t('settings.reopen.title')}</div>
                    <div className="setting-desc">{t('settings.reopen.desc')}</div>
                  </div>
                  <Switch checked={settings.general.reopenLastProject} onChange={(value) => updateSettings((draft) => { draft.general.reopenLastProject = value })} />
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <div className="setting-title">{t('settings.wordCount.title')}</div>
                    <div className="setting-desc">{t('settings.wordCount.desc')}</div>
                  </div>
                  <Switch checked={settings.general.showWordCount} onChange={(value) => updateSettings((draft) => { draft.general.showWordCount = value })} />
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <div className="setting-title">{t('settings.animations.title')}</div>
                    <div className="setting-desc">{t('settings.animations.desc')}</div>
                  </div>
                  <Switch checked={settings.general.animations} onChange={(value) => updateSettings((draft) => { draft.general.animations = value })} />
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <div className="setting-title">{t('settings.autosave.title')}</div>
                    <div className="setting-desc">{t('settings.autosave.desc')}</div>
                  </div>
                  <div className="settings-inline-control">
                    <input
                      className="input sm"
                      type="number"
                      min={1}
                      max={60}
                      value={settings.general.autosaveSeconds}
                      onChange={(event) => updateSettings((draft) => { draft.general.autosaveSeconds = Math.max(1, Number(event.target.value) || 2) })}
                    />
                    <span>{t('settings.autosave.unit')}</span>
                  </div>
                </div>
              </section>
              <section className="settings-section">
                <div className="settings-section-title">{t('settings.language.section')}</div>
                <Field label={t('settings.language.label')} hint={t('settings.language.hint')}>
                  <select className="select" value={settings.general.language} onChange={(event) => updateSettings((draft) => { draft.general.language = event.target.value })}>
                    <option value="es">Español</option>
                    <option value="en">English</option>
                  </select>
                </Field>
              </section>
            </div>
          )}

          {tab === 'editor' && (
            <div className="settings-pane">
              <div className="settings-pane-head">
                <h3>{t('settings.editor.title')}</h3>
                <p>{t('settings.editor.subtitle')}</p>
              </div>
              <section className="settings-section">
                <div className="settings-section-title">{t('settings.editor.typography')}</div>
                <div className="font-options">
                  {FONT_FAMILIES.map((font) => (
                    <button
                      key={font.id}
                      className={`font-card ${settings.editor.fontFamily === font.id ? 'active' : ''}`}
                      onClick={() => updateSettings((draft) => { draft.editor.fontFamily = font.id })}
                      style={{ fontFamily: font.family }}
                    >
                      <span className="font-sample">Aa</span>
                      <span>{font.label}</span>
                    </button>
                  ))}
                </div>
                <div className="field-row mt-16">
                  <Field label={`${t('settings.editor.fontSize')} · ${settings.editor.fontSize}px`}>
                    <input className="range" type="range" min={14} max={28} step={1} value={settings.editor.fontSize} onChange={(event) => updateSettings((draft) => { draft.editor.fontSize = Number(event.target.value) })} />
                  </Field>
                  <Field label={`${t('settings.editor.lineHeight')} · ${settings.editor.lineHeight}`}>
                    <input className="range" type="range" min={1.4} max={2.2} step={0.05} value={settings.editor.lineHeight} onChange={(event) => updateSettings((draft) => { draft.editor.lineHeight = Number(event.target.value) })} />
                  </Field>
                </div>
                <Field label={`${t('settings.editor.pageWidth')} · ${settings.editor.maxWidth}px`} className="mt-16">
                  <input className="range" type="range" min={560} max={980} step={20} value={settings.editor.maxWidth} onChange={(event) => updateSettings((draft) => { draft.editor.maxWidth = Number(event.target.value) })} />
                </Field>
              </section>
              <section className="settings-section">
                <div className="setting-row">
                  <div className="setting-info">
                    <div className="setting-title">{t('settings.editor.spellcheck.title')}</div>
                    <div className="setting-desc">{t('settings.editor.spellcheck.desc')}</div>
                  </div>
                  <Switch checked={settings.editor.spellcheck} onChange={(value) => updateSettings((draft) => { draft.editor.spellcheck = value })} />
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <div className="setting-title">{t('settings.editor.focusDim.title')}</div>
                    <div className="setting-desc">{t('settings.editor.focusDim.desc')}</div>
                  </div>
                  <Switch checked={settings.editor.focusDim} onChange={(value) => updateSettings((draft) => { draft.editor.focusDim = value })} />
                </div>
              </section>
              <section className="settings-section">
                <div className="settings-section-title">{t('settings.editor.preview')}</div>
                <div className="editor-preview" style={{ fontFamily: FONT_FAMILIES.find((font) => font.id === settings.editor.fontFamily)?.family }}>
                  <div className="editor-preview-title">{t('settings.editor.previewTitle')}</div>
                  <p style={{ fontSize: settings.editor.fontSize, lineHeight: settings.editor.lineHeight }}>
                    {t('settings.editor.previewText')}
                  </p>
                </div>
              </section>
            </div>
          )}

          {tab === 'ai' && (
            <div className="settings-pane">
              <div className="settings-pane-head">
                <h3>{t('settings.ai.title')}</h3>
                <p>{t('settings.ai.subtitle')}</p>
              </div>
              <section className="settings-section">
                <div className="setting-row">
                  <div className="setting-info">
                    <div className="setting-title">{t('settings.ai.enable.title')}</div>
                    <div className="setting-desc">{t('settings.ai.enable.desc')}</div>
                  </div>
                  <Switch checked={settings.ai.enabled} onChange={(value) => updateSettings((draft) => { draft.ai.enabled = value })} />
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <div className="setting-title">{t('settings.ai.selection.title')}</div>
                    <div className="setting-desc">{t('settings.ai.selection.desc')}</div>
                  </div>
                  <Switch checked={settings.ai.selectionActions} onChange={(value) => updateSettings((draft) => { draft.ai.selectionActions = value })} disabled={!settings.ai.enabled} />
                </div>
              </section>
              <section className="settings-section">
                <div className="settings-section-title">{t('settings.ai.context')}</div>
                <div className="context-toggle-grid">
                  {([
                    ['includeManuscript', t('settings.ai.context.manuscript'), t('settings.ai.context.manuscriptDesc')],
                    ['includeCodex', t('settings.ai.context.codex'), t('settings.ai.context.codexDesc')],
                    ['includePlots', t('settings.ai.context.plots'), t('settings.ai.context.plotsDesc')],
                    ['includeSceneContent', t('settings.ai.context.sceneContent'), t('settings.ai.context.sceneContentDesc')]
                  ] as const).map(([key, label, description]) => (
                    <button
                      key={key}
                      className={`context-toggle ${settings.ai[key] ? 'active' : ''}`}
                      onClick={() => updateSettings((draft) => { draft.ai[key] = !draft.ai[key] })}
                    >
                      <span className="context-toggle-check">{settings.ai[key] && <Check size={11} />}</span>
                      <span><strong>{label}</strong><small>{description}</small></span>
                    </button>
                  ))}
                </div>
              </section>
              <section className="settings-section ai-providers-section">
                <div className="settings-section-title-row">
                  <div className="settings-section-title">{t('settings.ai.providers')}</div>
                  <button className="btn sm" onClick={addProvider}><Plus size={12} />{t('settings.ai.add')}</button>
                </div>
                <div className="provider-layout">
                  <div className="provider-list">
                    {settings.providers.map((provider) => (
                      <button
                        key={provider.id}
                        className={`provider-list-item ${selectedProvider === provider.id ? 'active' : ''}`}
                        onClick={() => setSelectedProvider(provider.id)}
                      >
                        <span className={`provider-list-icon ${provider.category}`}>
                          {provider.category === 'local' ? <HardDrive size={14} /> : <Cloud size={14} />}
                        </span>
                        <span className="grow">
                          <strong>{provider.name}</strong>
                          <small>{provider.model || t('settings.ai.noModel')}</small>
                        </span>
                        {settings.ai.activeProviderId === provider.id && <span className="provider-active-mark"><Check size={10} />{t('settings.ai.active')}</span>}
                      </button>
                    ))}
                  </div>
                  <div className="provider-detail">
                    {selected ? (
                      <ProviderPanel provider={selected} onNotify={(message, tone) => useAppStore.getState().pushToast(message, tone)} />
                    ) : (
                      <div className="provider-empty">{t('settings.ai.emptyProvider')}</div>
                    )}
                  </div>
                </div>
              </section>
            </div>
          )}

          {tab === 'backups' && (
            <div className="settings-pane">
              <div className="settings-pane-head">
                <h3>{t('settings.backups.title')}</h3>
                <p>{t('settings.backups.subtitle')}</p>
              </div>
              <section className="settings-section">
                <div className="setting-row">
                  <div className="setting-info">
                    <div className="setting-title">{t('settings.backups.snapshots.title')}</div>
                    <div className="setting-desc">{t('settings.backups.snapshots.desc')}</div>
                  </div>
                  <Switch checked={settings.backups.snapshotsEnabled} onChange={(value) => updateSettings((draft) => { draft.backups.snapshotsEnabled = value })} />
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <div className="setting-title">{t('settings.backups.limit.title')}</div>
                    <div className="setting-desc">{t('settings.backups.limit.desc')}</div>
                  </div>
                  <div className="settings-inline-control">
                    <input className="input sm" type="number" min={5} max={500} value={settings.backups.snapshotLimit} onChange={(event) => updateSettings((draft) => { draft.backups.snapshotLimit = Math.max(5, Number(event.target.value) || 40) })} />
                    <span>{t('settings.backups.limit.unit')}</span>
                  </div>
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <div className="setting-title">{t('settings.backups.auto.title')}</div>
                    <div className="setting-desc">{t('settings.backups.auto.desc')}</div>
                  </div>
                  <div className="settings-inline-control">
                    <input className="input sm" type="number" min={5} max={240} step={5} value={settings.backups.autoBackupMinutes} onChange={(event) => updateSettings((draft) => { draft.backups.autoBackupMinutes = Math.max(5, Number(event.target.value) || 30) })} />
                    <span>{t('settings.backups.auto.unit')}</span>
                  </div>
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <div className="setting-title">{t('settings.backups.keep.title')}</div>
                    <div className="setting-desc">{t('settings.backups.keep.desc')}</div>
                  </div>
                  <div className="settings-inline-control">
                    <input className="input sm" type="number" min={3} max={100} value={settings.backups.backupLimit} onChange={(event) => updateSettings((draft) => { draft.backups.backupLimit = Math.max(3, Number(event.target.value) || 20) })} />
                    <span>{t('settings.backups.keep.unit')}</span>
                  </div>
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <div className="setting-title">{t('settings.backups.onExit.title')}</div>
                    <div className="setting-desc">{t('settings.backups.onExit.desc')}</div>
                  </div>
                  <Switch checked={settings.backups.backupOnExit} onChange={(value) => updateSettings((draft) => { draft.backups.backupOnExit = value })} />
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <div className="setting-title">{t('settings.backups.trash.title')}</div>
                    <div className="setting-desc">{t('settings.backups.trash.desc')}</div>
                  </div>
                  <div className="settings-inline-control">
                    <input className="input sm" type="number" min={0} max={3650} value={settings.backups.trashRetentionDays} onChange={(event) => updateSettings((draft) => { draft.backups.trashRetentionDays = Math.max(0, Number(event.target.value) || 0) })} />
                    <span>{t('settings.backups.trash.unit')}</span>
                  </div>
                </div>
              </section>
              <section className="settings-section">
                <div className="backup-action-row">
                  <div>
                    <ArchiveRestore size={17} />
                    <span><strong>{t('settings.backups.snapshotsAction.title')}</strong><small>{t('settings.backups.snapshotsAction.desc')}</small></span>
                  </div>
                  <button className="btn sm" disabled={!project} onClick={() => setSnapshotsOpen(true)}>{t('settings.backups.snapshotsAction.button')}</button>
                </div>
                <div className="backup-action-row">
                  <div>
                    <Database size={17} />
                    <span><strong>{t('settings.backups.copiesAction.title')}</strong><small>{t('settings.backups.copiesAction.desc')}</small></span>
                  </div>
                  <button className="btn sm" disabled={!project} onClick={() => setBackupManagerOpen(true)}>{t('settings.backups.copiesAction.button')}</button>
                </div>
                <div className="backup-action-row">
                  <div>
                    <Trash2 size={17} />
                    <span><strong>{t('settings.backups.trashAction.title')}</strong><small>{project?.trash.length || 0} {t('settings.backups.trashAction.docs')} · {settings.backups.trashRetentionDays > 0 ? `${settings.backups.trashRetentionDays} ${t('settings.backups.trashAction.retention')}` : t('settings.backups.trashAction.indefinite')}</small></span>
                  </div>
                  <button className="btn sm" disabled={!project} onClick={() => { setOpen(false); setTrashOpen(true) }}>{t('settings.backups.trashAction.button')}</button>
                </div>
                {appInfo?.dataPath && (
                  <div className="data-path"><HardDrive size={12} /><span>{appInfo.dataPath}</span></div>
                )}
              </section>
              <div className="settings-note">
                <Feather size={14} />
                <p>{t('settings.backups.note')}</p>
              </div>
            </div>
          )}

          {tab === 'about' && (
            <div className="settings-pane">
              <div className="about-hero">
                <AppIcon className="brand-mark about-mark" />
                <h3>NovelCraft</h3>
                <p>{t('settings.about.tagline')}</p>
                <span className="chip">{t('settings.about.version')} {appInfo?.version || '1.1.0'}</span>
                <div className="about-author">
                  <span className="about-author-label">{t('settings.about.author')}</span>
                  <span className="about-author-name">NULLUSNULL</span>
                  <div className="about-links">
                    <button className="btn ghost" onClick={() => window.novelcraft.openExternal(GUIDE_GITHUB_URL)}>
                      <Github size={13} />
                      GitHub
                    </button>
                    <button className="btn kofi-btn" onClick={() => window.novelcraft.openExternal(GUIDE_KOFI_URL)}>
                      <Coffee size={13} />
                      {t('settings.about.donate')}
                    </button>
                    <button className="btn primary" onClick={() => setGuideOpen(true)}>
                      <BookOpen size={13} />
                      {t('settings.about.guide')}
                    </button>
                  </div>
                </div>
              </div>
              <section className="settings-section about-specs">
                <div><span>Electron</span><strong>{appInfo?.electron || '—'}</strong></div>
                <div><span>Chromium</span><strong>{appInfo?.chrome || '—'}</strong></div>
                <div><span>{t('settings.about.platform')}</span><strong>{appInfo?.platform || '—'}</strong></div>
                <div><span>{t('settings.about.data')}</span><strong className="mono truncate">{appInfo?.dataPath || '—'}</strong></div>
              </section>
              <section className="settings-section">
                <div className="settings-section-title">{t('settings.about.philosophy')}</div>
                <p className="about-text">
                  {t('settings.about.philosophyText')}
                </p>
              </section>
              <section className="settings-section">
                <div className="settings-section-title">{t('settings.about.shortcuts')}</div>
                <div className="shortcut-grid">
                  <div><kbd>Ctrl K</kbd><span>{t('settings.about.shortcut.commandPalette')}</span></div>
                  <div><kbd>Ctrl S</kbd><span>{t('settings.about.shortcut.save')}</span></div>
                  <div><kbd>Ctrl ,</kbd><span>{t('settings.about.shortcut.settings')}</span></div>
                  <div><kbd>Ctrl ⇧ F</kbd><span>{t('settings.about.shortcut.focus')}</span></div>
                  <div><kbd>Ctrl ⇧ A</kbd><span>{t('settings.about.shortcut.ai')}</span></div>
                  <div><kbd>Alt 1-4</kbd><span>{t('settings.about.shortcut.views')}</span></div>
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
      <UsageGuide open={guideOpen} onClose={() => setGuideOpen(false)} />
    </Modal>
  )
}

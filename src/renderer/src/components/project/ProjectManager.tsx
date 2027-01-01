import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  Download,
  Feather,
  FolderOpen,
  Import,
  Library,
  Loader2,
  Minus,
  MoreHorizontal,
  Pencil,
  Plus,
  Save,
  Search,
  Sparkles,
  Square,
  Trash2,
  X
} from 'lucide-react'
import type { CreateProjectInput, LibraryEntry, Project, ProjectUpdateInput } from '@shared/types'
import { COVER_COLORS, EMPTY_PROJECT_INPUT, GENRES } from '@shared/defaults'
import { formatNumber, stripHtml } from '@shared/project'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n'
import { AppIcon } from '../AppIcon'
import { ContextMenu, type ContextMenuItem } from '../ui/ContextMenu'
import { ConfirmDialog, Modal } from '../ui/Modal'
import { CoverUpload, Field } from '../ui/Form'

function coverStyle(color: string, image?: string): React.CSSProperties {
  if (image) {
    return {
      backgroundColor: color,
      backgroundImage: `linear-gradient(180deg, rgba(0, 0, 0, 0.04), rgba(0, 0, 0, 0.52)), url(${image})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center'
    }
  }
  return {
    background: `linear-gradient(150deg, color-mix(in srgb, ${color} 88%, #1a1410), color-mix(in srgb, ${color} 35%, #111217))`
  }
}

function formatDate(iso: string, t: (key: string) => string): string {
  if (!iso) return t('library.date.noActivity')
  const date = new Date(iso)
  const now = Date.now()
  const diff = now - date.getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 2) return t('library.date.now')
  if (minutes < 60) return `${t('library.date.agoPrefix')} ${minutes} ${t('library.date.minutesUnit')} ${t('library.date.agoSuffix')}`.trim()
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${t('library.date.agoPrefix')} ${hours} ${t('library.date.hoursUnit')} ${t('library.date.agoSuffix')}`.trim()
  const days = Math.floor(hours / 24)
  if (days < 7) return `${t('library.date.agoPrefix')} ${days} ${t('library.date.daysUnit')} ${t('library.date.agoSuffix')}`.trim()
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function projectToForm(project: Project): ProjectUpdateInput {
  return {
    title: project.title,
    author: project.author,
    genre: project.genre,
    language: project.language,
    synopsis: project.synopsis,
    description: project.description,
    coverColor: project.coverColor,
    coverImage: project.coverImage || '',
    wordGoal: project.wordGoal,
    targetDate: project.targetDate || ''
  }
}

export function ProjectForm({
  open,
  onClose,
  initial,
  mode = 'create',
  projectId
}: {
  open: boolean
  onClose: () => void
  initial?: ProjectUpdateInput
  mode?: 'create' | 'edit'
  projectId?: string
}) {
  const createProjectFromInput = useAppStore((state) => state.createProjectFromInput)
  const updateProjectFromInput = useAppStore((state) => state.updateProjectFromInput)
  const pushToast = useAppStore((state) => state.pushToast)
  const t = useT()
  const emptyForm = (): ProjectUpdateInput => ({ ...structuredClone(EMPTY_PROJECT_INPUT), targetDate: '' })
  const [form, setForm] = useState<ProjectUpdateInput>(initial || emptyForm())
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) setForm(initial || emptyForm())
  }, [open, projectId])

  const patch = (values: Partial<ProjectUpdateInput>): void => setForm((current) => ({ ...current, ...values }))

  const submit = async (): Promise<void> => {
    if (!form.title.trim() || saving) return
    setSaving(true)
    try {
      const payload: ProjectUpdateInput = {
        ...form,
        title: form.title.trim(),
        author: form.author.trim(),
        wordGoal: Math.max(0, Number(form.wordGoal) || 80000)
      }
      if (mode === 'edit' && projectId) {
        await updateProjectFromInput(projectId, payload)
      } else {
        await createProjectFromInput(payload)
      }
      onClose()
    } catch (error) {
      pushToast(error instanceof Error ? error.message : String(error), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      eyebrow={mode === 'edit' ? t('library.form.eyebrowEdit') : t('library.form.eyebrowNew')}
      title={mode === 'edit' ? t('library.form.titleEdit') : t('library.form.titleNew')}
      subtitle={
        mode === 'edit'
          ? t('library.form.subtitleEdit')
          : t('library.form.subtitleNew')
      }
      footer={
        <>
          <button className="btn" onClick={onClose}>{t('common.cancel')}</button>
          <button className="btn btn-primary" onClick={() => void submit()} disabled={!form.title.trim() || saving}>
            {saving ? <Loader2 size={13} style={{ animation: 'spin 800ms linear infinite' }} /> : mode === 'edit' ? <Save size={13} /> : <Sparkles size={13} />}
            {mode === 'edit' ? t('library.form.save') : t('library.form.create')}
          </button>
        </>
      }
    >
      <div className="new-project-layout">
        <div className="new-project-main">
          <Field label={t('library.form.titleLabel')}>
            <input
              className="input"
              value={form.title}
              onChange={(event) => patch({ title: event.target.value })}
              placeholder={t('library.form.titlePlaceholder')}
              autoFocus
              onKeyDown={(event) => {
                if (event.key === 'Enter') void submit()
              }}
            />
          </Field>
          <div className="field-row mt-16">
            <Field label={t('library.form.authorLabel')}>
              <input className="input" value={form.author} onChange={(event) => patch({ author: event.target.value })} placeholder={t('library.form.authorPlaceholder')} />
            </Field>
            <Field label={t('library.form.genre')}>
              <select className="select" value={form.genre} onChange={(event) => patch({ genre: event.target.value })}>
                {GENRES.map((genre) => <option key={genre} value={genre}>{genre}</option>)}
              </select>
            </Field>
          </div>
          <div className="field-row mt-16">
            <Field label={t('library.form.language')}>
              <select className="select" value={form.language} onChange={(event) => patch({ language: event.target.value })}>
                <option value="Español">Español</option>
                <option value="English">English</option>
                <option value="Français">Français</option>
                <option value="Deutsch">Deutsch</option>
                <option value="Português">Português</option>
                <option value="Italiano">Italiano</option>
              </select>
            </Field>
            <Field label={t('library.form.wordGoal')}>
              <input className="input" type="number" min={0} step={5000} value={form.wordGoal} onChange={(event) => patch({ wordGoal: Number(event.target.value) || 0 })} />
            </Field>
          </div>
          {mode === 'edit' && (
            <Field label={t('library.form.targetDate')} className="mt-16" hint={t('library.form.targetDateHint')}>
              <input className="input" type="date" value={form.targetDate || ''} onChange={(event) => patch({ targetDate: event.target.value })} />
            </Field>
          )}
          <Field label={t('library.form.synopsis')} className="mt-16" hint={t('library.form.synopsisHint')}>
            <textarea className="textarea" rows={4} value={form.synopsis} onChange={(event) => patch({ synopsis: event.target.value })} placeholder={t('library.form.synopsisPlaceholder')} />
          </Field>
          <Field label={t('library.form.notes')} className="mt-16">
            <textarea className="textarea" rows={2} value={form.description} onChange={(event) => patch({ description: event.target.value })} placeholder={t('library.form.notesPlaceholder')} />
          </Field>
        </div>
        <div className="new-project-cover">
          <CoverUpload
            value={form.coverImage || ''}
            color={form.coverColor}
            title={form.title}
            author={form.author}
            onChange={(coverImage) => patch({ coverImage })}
          />
          <div className="cover-color-row">
            {COVER_COLORS.map((color) => (
              <button
                key={color}
                className={`cover-color ${form.coverColor === color ? 'active' : ''}`}
                style={{ background: color }}
                onClick={() => patch({ coverColor: color })}
                aria-label={`${t('common.color')} ${color}`}
              />
            ))}
          </div>
          <p className="new-project-hint">{t('library.form.coverHint')}</p>
        </div>
      </div>
    </Modal>
  )
}

function ProjectCard({
  entry,
  onOpen,
  onMenu
}: {
  entry: LibraryEntry
  onOpen: () => void
  onMenu: (event: React.MouseEvent) => void
}) {
  const t = useT()
  const progress = entry.wordGoal > 0 ? Math.min(100, Math.round((entry.wordCount / entry.wordGoal) * 100)) : 0
  return (
    <article className="project-card" onClick={onOpen} data-testid={`project-card-${entry.id}`}>
      <div className="project-cover" style={coverStyle(entry.coverColor, entry.coverImage)}>
        <AppIcon className="project-cover-mark" />
        <strong>{entry.title}</strong>
        <span>{entry.author || t('common.authorUndefined')}</span>
        <em>{entry.genre}</em>
        <span className="project-cover-spine" />
      </div>
      <div className="project-card-body">
        <div className="project-card-heading">
          <div>
            <h3>{entry.title}</h3>
            <p>{entry.genre}</p>
          </div>
          <button className="icon-btn sm" onClick={(event) => { event.stopPropagation(); onMenu(event) }} title={t('library.moreOptions')}>
            <MoreHorizontal size={15} />
          </button>
        </div>
        <div className="project-card-stats">
          <span><strong>{formatNumber(entry.wordCount)}</strong> {t('library.card.words')}</span>
          <span><strong>{progress}%</strong> {t('library.card.goal')}</span>
        </div>
        <div className="project-card-progress"><span style={{ width: `${progress}%`, background: entry.coverColor }} /></div>
        <div className="project-card-foot">
          <span><CalendarDays size={11} />{formatDate(entry.lastOpenedAt, t)}</span>
          <span className="project-open-label">{t('library.card.open')} <ArrowRight size={11} /></span>
        </div>
      </div>
    </article>
  )
}

export function ProjectManager() {
  const t = useT()
  const open = useAppStore((state) => state.projectManagerOpen)
  const library = useAppStore((state) => state.library)
  const project = useAppStore((state) => state.project)
  const appInfo = useAppStore((state) => state.appInfo)
  const bootError = useAppStore((state) => state.bootError)
  const setOpen = useAppStore((state) => state.setProjectManagerOpen)
  const openProjectById = useAppStore((state) => state.openProjectById)
  const deleteProjectById = useAppStore((state) => state.deleteProjectById)
  const importProject = useAppStore((state) => state.importProject)
  const createDemo = useAppStore((state) => state.createDemo)
  const pushToast = useAppStore((state) => state.pushToast)
  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [maximized, setMaximized] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [editing, setEditing] = useState<Project | null>(null)
  const [deleting, setDeleting] = useState<LibraryEntry | null>(null)
  const [menu, setMenu] = useState<{ x: number; y: number; entry: LibraryEntry } | null>(null)
  const [importing, setImporting] = useState(false)
  const [creatingDemo, setCreatingDemo] = useState(false)

  useEffect(() => {
    if (!open) {
      setFormOpen(false)
      setEditing(null)
      setMenu(null)
    }
  }, [open])

  useEffect(() => {
    return window.novelcraft.onFullscreenChange(setFullscreen)
  }, [])

  async function importAction(): Promise<void> {
    setImporting(true)
    try {
      await importProject()
    } finally {
      setImporting(false)
    }
  }

  const libraryRequest = useAppStore((state) => state.libraryRequest)
  const setLibraryRequest = useAppStore((state) => state.setLibraryRequest)

  useEffect(() => {
    if (!open || !libraryRequest) return
    const request = libraryRequest
    setLibraryRequest(null)
    if (request === 'new') setFormOpen(true)
    if (request === 'import') void importAction()
  }, [open, libraryRequest, setLibraryRequest])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return library
    return library.filter((entry) => `${entry.title} ${entry.author} ${entry.genre}`.toLowerCase().includes(normalized))
  }, [library, query])

  const totalWords = useMemo(() => library.reduce((total, entry) => total + entry.wordCount, 0), [library])

  if (!open) return null

  const canClose = Boolean(project)

  const demoAction = async (): Promise<void> => {
    setCreatingDemo(true)
    try {
      await createDemo()
    } catch (error) {
      pushToast(error instanceof Error ? error.message : String(error), 'error')
    } finally {
      setCreatingDemo(false)
    }
  }

  const exportEntry = async (entry: LibraryEntry): Promise<void> => {
    try {
      const result = await window.novelcraft.exportProject(entry.id)
      if (!result.canceled) pushToast(`${t('library.toast.exported')}: ${result.filePath}`, 'success')
    } catch (error) {
      pushToast(error instanceof Error ? error.message : String(error), 'error')
    }
  }

  const revealEntry = async (entry: LibraryEntry): Promise<void> => {
    try {
      await window.novelcraft.revealProject(entry.id)
    } catch (error) {
      pushToast(error instanceof Error ? error.message : String(error), 'error')
    }
  }

  const editEntry = async (entry: LibraryEntry): Promise<void> => {
    try {
      const loaded = project?.id === entry.id ? project : await window.novelcraft.getProject(entry.id)
      setEditing(loaded)
    } catch (error) {
      pushToast(error instanceof Error ? error.message : String(error), 'error')
    }
  }

  const menuItems = (entry: LibraryEntry): ContextMenuItem[] => [
    { id: 'open', label: t('library.menu.open'), icon: <BookOpen size={13} />, action: () => void openProjectById(entry.id) },
    { id: 'edit', label: t('library.menu.edit'), icon: <Pencil size={13} />, action: () => void editEntry(entry) },
    { id: 'export', label: t('library.menu.export'), icon: <Download size={13} />, action: () => void exportEntry(entry) },
    { id: 'reveal', label: t('library.menu.reveal'), icon: <FolderOpen size={13} />, action: () => void revealEntry(entry) },
    { id: 'sep', divider: true },
    { id: 'delete', label: t('library.menu.delete'), icon: <Trash2 size={13} />, danger: true, action: () => setDeleting(entry) }
  ]

  return (
    <div className="project-manager" data-testid="project-manager">
      <div className="project-manager-glow" />
      <header className={`library-header ${appInfo?.platform === 'darwin' ? 'platform-darwin' : ''} ${fullscreen ? 'fullscreen' : ''}`}>
        <div className="library-brand">
          <AppIcon className="brand-mark lg" />
          <div>
            <span className="library-eyebrow">NovelCraft</span>
            <h1>{t('library.title')}</h1>
          </div>
        </div>
        <div className="library-header-actions">
          <button className="btn" onClick={() => void importAction()} disabled={importing}>
            {importing ? <Loader2 size={14} style={{ animation: 'spin 800ms linear infinite' }} /> : <Import size={14} />}
            {t('library.import')}
          </button>
          <button className="btn btn-primary" onClick={() => setFormOpen(true)}>
            <Plus size={14} />
            {t('library.newNovel')}
          </button>
          {canClose && (
            <button className="icon-btn library-close" onClick={() => setOpen(false)} title={t('library.close')}>
              <X size={18} />
            </button>
          )}
          {appInfo?.platform !== 'darwin' && (
            <div className="window-controls library-window-controls">
              <button className="window-control" onClick={() => window.novelcraft.minimizeWindow()} title={t('titlebar.minimize')}>
                <Minus size={14} />
              </button>
              <button
                className="window-control"
                onClick={async () => setMaximized(await window.novelcraft.maximizeWindow())}
                title={maximized ? t('titlebar.restore') : t('titlebar.maximize')}
              >
                <Square size={11} />
              </button>
              <button className="window-control close" onClick={() => window.novelcraft.closeWindow()} title={t('library.quit')}>
                <X size={15} />
              </button>
            </div>
          )}
        </div>
      </header>

      {bootError && <div className="library-error">{bootError}</div>}

      <div className="library-toolbar">
        <div className="library-search">
          <Search size={14} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('library.searchPlaceholder')} />
        </div>
        <div className="library-summary">
          <span>{library.length} {t('library.projects')}</span>
          <span className="dot-sep" />
          <span>{formatNumber(totalWords)} {t('library.wordsWritten')}</span>
        </div>
      </div>

      <div className="library-content">
        {filtered.length > 0 ? (
          <div className="project-grid">
            <button className="new-project-card" onClick={() => setFormOpen(true)}>
              <span className="new-project-card-icon"><Plus size={22} /></span>
              <strong>{t('library.newCard.title')}</strong>
              <p>{t('library.newCard.desc')}</p>
            </button>
            {filtered.map((entry) => (
              <ProjectCard
                key={entry.id}
                entry={entry}
                onOpen={() => void openProjectById(entry.id)}
                onMenu={(event) => setMenu({ x: event.clientX, y: event.clientY, entry })}
              />
            ))}
          </div>
        ) : library.length > 0 ? (
          <div className="library-empty">
            <Search size={24} />
            <h2>{t('library.noMatches')}</h2>
            <p>{t('library.noMatchesDesc')}</p>
            <button className="btn" onClick={() => setQuery('')}>{t('library.clearSearch')}</button>
          </div>
        ) : (
          <div className="library-empty library-welcome">
            <div className="library-welcome-icon"><Library size={29} /></div>
            <span className="library-eyebrow">{t('library.welcomeEyebrow')}</span>
            <h2>{t('library.welcomeTitle')}</h2>
            <p>{t('library.welcomeDesc')}</p>
            <div className="library-welcome-actions">
              <button className="btn btn-primary lg" onClick={() => setFormOpen(true)}>
                <Feather size={15} />
                {t('library.createFirst')}
              </button>
              <button className="btn lg" onClick={() => void demoAction()} disabled={creatingDemo}>
                {creatingDemo ? <Loader2 size={15} /> : <Sparkles size={15} />}
                {t('library.exploreDemo')}
              </button>
            </div>
          </div>
        )}
      </div>

      <footer className="library-footer">
        <span><Check size={11} />{t('library.localPrivate')}</span>
        <span className="grow" />
        {project && <span className="faint">{t('library.openProject')}: {project.title}</span>}
      </footer>

      <ProjectForm open={formOpen} onClose={() => setFormOpen(false)} />
      <ProjectForm
        open={Boolean(editing)}
        mode="edit"
        projectId={editing?.id}
        initial={editing ? projectToForm(editing) : undefined}
        onClose={() => setEditing(null)}
      />

      {menu && <ContextMenu x={menu.x} y={menu.y} items={menuItems(menu.entry)} onClose={() => setMenu(null)} />}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) void deleteProjectById(deleting.id).catch((error) => pushToast(String(error), 'error'))
        }}
        title={t('library.delete.title')}
        message={`${t('library.delete.messagePrefix')}${deleting?.title}${t('library.delete.messageSuffix')}`}
        confirmLabel={t('library.delete.confirm')}
        danger
      />
    </div>
  )
}

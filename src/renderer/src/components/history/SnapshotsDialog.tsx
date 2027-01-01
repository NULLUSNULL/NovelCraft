import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Clock3,
  FileClock,
  History,
  Loader2,
  Plus,
  RotateCcw,
  Trash2
} from 'lucide-react'
import type { SnapshotInfo } from '@shared/types'
import { formatDateTime, formatNumber, stripHtml } from '@shared/project'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n'
import { ConfirmDialog, Modal } from '../ui/Modal'

export function SnapshotsDialog() {
  const t = useT()
  const open = useAppStore((state) => state.snapshotsOpen)
  const setOpen = useAppStore((state) => state.setSnapshotsOpen)
  const project = useAppStore((state) => state.project)
  const selectedDocumentId = useAppStore((state) => state.selectedDocumentId)
  const node = project && selectedDocumentId ? project.nodes[selectedDocumentId] : undefined
  const updateNode = useAppStore((state) => state.updateNode)
  const saveNow = useAppStore((state) => state.saveNow)
  const pushToast = useAppStore((state) => state.pushToast)
  const [snapshots, setSnapshots] = useState<SnapshotInfo[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)
  const [restoring, setRestoring] = useState<SnapshotInfo | null>(null)
  const [deleting, setDeleting] = useState<SnapshotInfo | null>(null)

  const load = useCallback(async (): Promise<void> => {
    if (!project || !node) {
      setSnapshots([])
      return
    }
    setLoading(true)
    try {
      const result = await window.novelcraft.listSnapshots(project.id, node.id)
      setSnapshots(result)
      setSelectedId((current) => (result.some((snapshot) => snapshot.id === current) ? current : result[0]?.id || ''))
    } catch (error) {
      pushToast(error instanceof Error ? error.message : String(error), 'error')
    } finally {
      setLoading(false)
    }
  }, [node, project, pushToast])

  useEffect(() => {
    if (open) void load()
  }, [open, load])

  const selected = useMemo(() => snapshots.find((snapshot) => snapshot.id === selectedId), [selectedId, snapshots])

  if (!project || !node) {
    return (
      <Modal open={open} onClose={() => setOpen(false)} title={t('history.versionHistory')} size="md">
        <div className="history-empty">
          <History size={26} />
          <h3>{t('history.noActiveDocument')}</h3>
          <p>{t('history.noActiveDocumentHint')}</p>
        </div>
      </Modal>
    )
  }

  const createManual = async (): Promise<void> => {
    setCreating(true)
    try {
      await saveNow()
      const snapshot = await window.novelcraft.createSnapshot(project.id, node.id)
      await load()
      setSelectedId(snapshot.id)
      pushToast(t('history.versionSaved'), 'success')
    } catch (error) {
      pushToast(error instanceof Error ? error.message : String(error), 'error')
    } finally {
      setCreating(false)
    }
  }

  const removeSnapshot = async (snapshot: SnapshotInfo): Promise<void> => {
    try {
      await window.novelcraft.deleteSnapshot(project.id, node.id, snapshot.id)
      setSnapshots((current) => current.filter((item) => item.id !== snapshot.id))
      if (selectedId === snapshot.id) setSelectedId('')
      pushToast(t('history.versionDeleted'), 'info')
    } catch (error) {
      pushToast(error instanceof Error ? error.message : String(error), 'error')
    }
  }

  const restoreSnapshot = (snapshot: SnapshotInfo): void => {
    updateNode(node.id, { content: snapshot.content })
    setOpen(false)
    pushToast(t('history.versionRestored').replace('{date}', formatDateTime(snapshot.createdAt)), 'success')
  }

  return (
    <>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="xl"
        className="history-modal"
        eyebrow={t('history.versions')}
        title={node.title}
        subtitle={t('history.snapshotSubtitle')}
        footer={
          <>
            <button className="btn" onClick={() => void load()} disabled={loading}>
              {loading ? <Loader2 size={13} style={{ animation: 'spin 800ms linear infinite' }} /> : <History size={13} />}
              {t('history.refresh')}
            </button>
            <span className="grow" />
            <button className="btn" onClick={() => setOpen(false)}>{t('history.close')}</button>
            <button className="btn btn-primary" onClick={() => void createManual()} disabled={creating}>
              {creating ? <Loader2 size={13} style={{ animation: 'spin 800ms linear infinite' }} /> : <Plus size={13} />}
              {t('history.saveCurrent')}
            </button>
          </>
        }
      >
        <div className="history-layout">
          <aside className="history-list-panel">
            <div className="history-list-head">
              <FileClock size={13} />
              <span>{snapshots.length} {t(snapshots.length === 1 ? 'history.versionOne' : 'history.versionMany')}</span>
              <span className="grow" />
              <span className="faint">{formatNumber(node.wordCount)} {t('history.wordsNow')}</span>
            </div>
            <div className="history-list">
              {loading && !snapshots.length && (
                <div className="history-loading"><Loader2 size={18} style={{ animation: 'spin 800ms linear infinite' }} /><span>{t('history.loading')}</span></div>
              )}
              {!loading && !snapshots.length && (
                <div className="history-empty-list">
                  <Clock3 size={20} />
                  <strong>{t('history.noVersions')}</strong>
                  <p>{t('history.noVersionsHint')}</p>
                  <button className="btn sm" onClick={() => void createManual()}>{t('history.saveFirst')}</button>
                </div>
              )}
              {snapshots.map((snapshot) => (
                <button
                  key={snapshot.id}
                  className={`history-item ${selectedId === snapshot.id ? 'active' : ''}`}
                  onClick={() => setSelectedId(snapshot.id)}
                >
                  <span className="history-item-dot" />
                  <span className="history-item-main">
                    <span>{formatDateTime(snapshot.createdAt)}</span>
                    <small>{formatNumber(snapshot.wordCount)} {t('history.wordsNow')}</small>
                  </span>
                </button>
              ))}
            </div>
          </aside>
          <section className="history-preview-panel">
            {selected ? (
              <>
                <div className="history-preview-head">
                  <div>
                    <span className="card-eyebrow">{t('history.snapshot')}</span>
                    <strong>{formatDateTime(selected.createdAt)}</strong>
                    <span>{formatNumber(selected.wordCount)} {t('history.wordsNow')}</span>
                  </div>
                  <div className="row">
                    <button className="icon-btn sm danger" title={t('history.deleteVersion')} onClick={() => setDeleting(selected)}>
                      <Trash2 size={14} />
                    </button>
                    <button className="btn sm" onClick={() => setRestoring(selected)}>
                      <RotateCcw size={12} />
                      {t('history.restore')}
                    </button>
                  </div>
                </div>
                <div className="history-preview-content">
                  {stripHtml(selected.content)
                    ? stripHtml(selected.content).split(/\n+/).map((paragraph, index) => <p key={index}>{paragraph}</p>)
                    : <p className="faint">{t('history.emptyVersion')}</p>}
                </div>
                <div className="history-compare-note">
                  {t('history.compareNote')}
                </div>
              </>
            ) : (
              <div className="history-no-selection">
                <History size={23} />
                <p>{t('history.selectVersion')}</p>
              </div>
            )}
          </section>
        </div>
      </Modal>
      <ConfirmDialog
        open={Boolean(restoring)}
        onClose={() => setRestoring(null)}
        onConfirm={() => {
          if (restoring) restoreSnapshot(restoring)
        }}
        title={t('history.restoreTitle')}
        message={t('history.restoreMessage').replace('{title}', node.title).replace('{date}', restoring ? formatDateTime(restoring.createdAt) : '')}
        confirmLabel={t('history.restore')}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) void removeSnapshot(deleting)
        }}
        title={t('history.deleteVersion')}
        message={t('history.deleteVersionMessage')}
        confirmLabel={t('history.delete')}
        danger
      />
    </>
  )
}

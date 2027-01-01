import { useState } from 'react'
import { BookOpen, FileText, NotebookPen, RotateCcw, Trash2 } from 'lucide-react'
import type { TrashEntry } from '@shared/types'
import { formatNumber, formatRelativeDate } from '@shared/project'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n'
import { ConfirmDialog, Modal } from '../ui/Modal'

const KIND_KEYS: Record<TrashEntry['kind'], string> = {
  chapter: 'history.trashKind.chapter',
  scene: 'history.trashKind.scene',
  note: 'history.trashKind.note'
}

function entryWords(entry: TrashEntry): number {
  return entry.nodes.reduce((total, node) => total + (node.wordCount || 0), 0)
}

function entryIcon(entry: TrashEntry) {
  if (entry.kind === 'chapter') return <BookOpen size={15} />
  if (entry.kind === 'note') return <NotebookPen size={15} />
  return <FileText size={15} />
}

export function TrashDialog() {
  const t = useT()
  const open = useAppStore((state) => state.trashOpen)
  const setOpen = useAppStore((state) => state.setTrashOpen)
  const project = useAppStore((state) => state.project)
  const retentionDays = useAppStore((state) => state.settings.backups.trashRetentionDays)
  const restoreTrashEntry = useAppStore((state) => state.restoreTrashEntry)
  const deleteTrashEntry = useAppStore((state) => state.deleteTrashEntry)
  const emptyTrash = useAppStore((state) => state.emptyTrash)
  const [deleting, setDeleting] = useState<TrashEntry | null>(null)
  const [emptyConfirm, setEmptyConfirm] = useState(false)

  if (!project) return null
  const entries = project.trash
  const retentionLabel =
    retentionDays > 0
      ? t('history.retentionDays')
          .replace('{days}', String(retentionDays))
          .replace('{label}', t(retentionDays === 1 ? 'history.retentionDay' : 'history.retentionDaysPlural'))
      : t('history.retentionForever')

  return (
    <>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        eyebrow={t('history.trash')}
        title={t('history.deletedDocuments')}
        subtitle={retentionLabel}
        footer={
          <>
            <button className="btn btn-danger" onClick={() => setEmptyConfirm(true)} disabled={!entries.length}>
              <Trash2 size={13} />
              {t('history.emptyTrash')}
            </button>
            <span className="grow" />
            <button className="btn" onClick={() => setOpen(false)}>{t('history.close')}</button>
          </>
        }
      >
        <div className="trash-intro">
          <span className="trash-intro-icon"><Trash2 size={16} /></span>
          <div>
            <strong>{entries.length} {t(entries.length === 1 ? 'history.documentOne' : 'history.documentMany')}</strong>
            <span>{t('history.trashHint')}</span>
          </div>
        </div>
        {entries.length ? (
          <div className="trash-list">
            {entries.map((entry) => (
              <div className="trash-row" key={entry.id}>
                <span className={`trash-kind ${entry.kind}`}>{entryIcon(entry)}</span>
                <div className="trash-main">
                  <strong>{entry.title}</strong>
                  <small>
                    {t(KIND_KEYS[entry.kind])}
                    {entry.kind === 'chapter' && entry.nodes.length > 1 ? ` · ${entry.nodes.length - 1} ${t('history.trashKind.scene')}` : ''}
                    {` · ${formatNumber(entryWords(entry))} ${t('history.wordsNow')} · ${formatRelativeDate(entry.deletedAt)}`}
                  </small>
                </div>
                <button className="btn sm" onClick={() => restoreTrashEntry(entry.id)}>
                  <RotateCcw size={12} />
                  {t('history.restore')}
                </button>
                <button
                  className="icon-btn sm danger"
                  title={t('history.deletePermanently')}
                  onClick={() => setDeleting(entry)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="trash-empty">
            <Trash2 size={22} />
            <strong>{t('history.trashEmpty')}</strong>
            <p>{t('history.trashEmptyHint')}</p>
          </div>
        )}
      </Modal>
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteTrashEntry(deleting.id)
        }}
        title={t('history.deletePermanently')}
        message={`«${deleting?.title || ''}» se borrará para siempre. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        danger
      />
      <ConfirmDialog
        open={emptyConfirm}
        onClose={() => setEmptyConfirm(false)}
        onConfirm={emptyTrash}
        title={t('history.emptyTrash')}
        message={t('history.emptyTrashMessage').replace('{count}', String(entries.length)).replace('{label}', t(entries.length === 1 ? 'history.documentOne' : 'history.documentMany'))}
        confirmLabel={t('history.emptyTrash')}
        danger
      />
    </>
  )
}

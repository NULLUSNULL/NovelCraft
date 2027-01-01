import { registerStrings } from './index'

registerStrings({
  'history.versions': { es: 'Versiones', en: 'Versions' },
  'history.versionHistory': { es: 'Historial de versiones', en: 'Version history' },
  'history.noActiveDocument': { es: 'Sin documento activo', en: 'No active document' },
  'history.noActiveDocumentHint': {
    es: 'Abre una escena o nota para consultar sus versiones anteriores.',
    en: 'Open a scene or note to browse its previous versions.'
  },
  'history.snapshotSubtitle': {
    es: 'Cada guardado con cambios relevantes crea una instantánea de esta escena.',
    en: 'Every save with relevant changes creates a snapshot of this scene.'
  },
  'history.refresh': { es: 'Actualizar', en: 'Refresh' },
  'history.close': { es: 'Cerrar', en: 'Close' },
  'history.saveCurrent': { es: 'Guardar versión actual', en: 'Save current version' },
  'history.versionOne': { es: 'versión', en: 'version' },
  'history.versionMany': { es: 'versiones', en: 'versions' },
  'history.wordsNow': { es: 'palabras ahora', en: 'words now' },
  'history.loading': { es: 'Cargando historial...', en: 'Loading history...' },
  'history.noVersions': { es: 'Aún no hay versiones', en: 'No versions yet' },
  'history.noVersionsHint': {
    es: 'Se crean automáticamente al guardar cambios en esta escena.',
    en: 'They are created automatically when you save changes in this scene.'
  },
  'history.saveFirst': { es: 'Guardar la primera', en: 'Save the first one' },
  'history.snapshot': { es: 'Instantánea', en: 'Snapshot' },
  'history.deleteVersion': { es: 'Eliminar versión', en: 'Delete version' },
  'history.restore': { es: 'Restaurar', en: 'Restore' },
  'history.emptyVersion': { es: 'Esta versión estaba vacía.', en: 'This version was empty.' },
  'history.compareNote': {
    es: 'Restaurar reemplazará el texto actual de la escena. La versión actual seguirá disponible si vuelves a guardar.',
    en: 'Restoring will replace the current scene text. The current version will still be available if you save again.'
  },
  'history.selectVersion': {
    es: 'Selecciona una versión para leerla y restaurarla.',
    en: 'Select a version to read and restore it.'
  },
  'history.restoreTitle': { es: 'Restaurar versión', en: 'Restore version' },
  'history.restoreMessage': {
    es: 'Se reemplazará el texto actual de «{title}» por la versión del {date}.',
    en: 'The current text of «{title}» will be replaced by the version from {date}.'
  },
  'history.deleteVersionMessage': {
    es: 'Esta instantánea se borrará del historial de forma permanente.',
    en: 'This snapshot will be permanently removed from the history.'
  },
  'history.delete': { es: 'Eliminar', en: 'Delete' },
  'history.versionSaved': { es: 'Versión guardada en el historial.', en: 'Version saved to history.' },
  'history.versionDeleted': { es: 'Versión eliminada.', en: 'Version deleted.' },
  'history.versionRestored': { es: 'Versión del {date} restaurada.', en: 'Version from {date} restored.' },

  'history.backups': { es: 'Copias de seguridad', en: 'Backups' },
  'history.security': { es: 'Seguridad', en: 'Security' },
  'history.noProject': { es: 'Sin proyecto abierto', en: 'No project open' },
  'history.noProjectHint': {
    es: 'Abre una novela para gestionar sus copias de seguridad.',
    en: 'Open a novel to manage its backups.'
  },
  'history.backupCreated': { es: 'Copia creada ({size}).', en: 'Backup created ({size}).' },
  'history.backupRestored': {
    es: 'Proyecto restaurado desde la copia de seguridad.',
    en: 'Project restored from the backup.'
  },
  'history.backupDeleted': { es: 'Copia eliminada.', en: 'Backup deleted.' },
  'history.archiveExported': { es: 'Archivo exportado: {path}', en: 'File exported: {path}' },
  'history.showFolder': { es: 'Mostrar carpeta', en: 'Show folder' },
  'history.exportZip': { es: 'Exportar ZIP', en: 'Export ZIP' },
  'history.createBackup': { es: 'Crear copia', en: 'Create backup' },
  'history.backupIntroTitle': { es: 'Tu novela completa en un archivo', en: 'Your whole novel in one file' },
  'history.backupIntroText': {
    es: 'Las copias incluyen el manuscrito, el codex, las tramas y el historial de versiones. Restaurar crea antes una copia de seguridad del estado actual.',
    en: 'Backups include the manuscript, the codex, the plots and the version history. Restoring first creates a backup of the current state.'
  },
  'history.availableBackups': { es: 'Copias disponibles', en: 'Available backups' },
  'history.autoBackupsHint': {
    es: 'Las copias automáticas se crean mientras trabajas',
    en: 'Automatic backups are created while you work'
  },
  'history.searchingBackups': { es: 'Buscando copias...', en: 'Looking for backups...' },
  'history.noBackups': { es: 'Todavía no hay copias', en: 'No backups yet' },
  'history.noBackupsHint': {
    es: 'Crea una copia manual ahora o deja que NovelCraft las genere automáticamente.',
    en: 'Create a manual backup now or let NovelCraft generate them automatically.'
  },
  'history.createFirstBackup': { es: 'Crear primera copia', en: 'Create first backup' },
  'history.deleteBackup': { es: 'Eliminar copia', en: 'Delete backup' },
  'history.restoreBackupTitle': { es: 'Restaurar copia de seguridad', en: 'Restore backup' },
  'history.restoreBackupMessage': {
    es: 'El proyecto volverá al estado guardado el {date}. Antes se creará una copia de seguridad del estado actual.',
    en: 'The project will return to the state saved on {date}. A backup of the current state will be created first.'
  },
  'history.restoreProject': { es: 'Restaurar proyecto', en: 'Restore project' },
  'history.deleteBackupMessage': {
    es: 'Se eliminará «{file}» de forma permanente.',
    en: '«{file}» will be permanently deleted.'
  },
  'history.backupKind.manual': { es: 'Manual', en: 'Manual' },
  'history.backupKind.auto': { es: 'Automática', en: 'Automatic' },
  'history.backupKind.safety': { es: 'Seguridad', en: 'Safety' },

  'history.trash': { es: 'Papelera', en: 'Trash' },
  'history.deletedDocuments': { es: 'Documentos eliminados', en: 'Deleted documents' },
  'history.retentionDays': {
    es: 'Los documentos se conservan {days} {label}.',
    en: 'Documents are kept for {days} {label}.'
  },
  'history.retentionDay': { es: 'día', en: 'day' },
  'history.retentionDaysPlural': { es: 'días', en: 'days' },
  'history.retentionForever': {
    es: 'La papelera conserva los documentos hasta que la vacíes.',
    en: 'The trash keeps documents until you empty it.'
  },
  'history.emptyTrash': { es: 'Vaciar papelera', en: 'Empty trash' },
  'history.documentOne': { es: 'documento', en: 'document' },
  'history.documentMany': { es: 'documentos', en: 'documents' },
  'history.trashHint': {
    es: 'Restaura lo que necesites o elimínalo definitivamente.',
    en: 'Restore what you need or delete it permanently.'
  },
  'history.deletePermanently': { es: 'Eliminar definitivamente', en: 'Delete permanently' },
  'history.trashEmpty': { es: 'La papelera está vacía', en: 'The trash is empty' },
  'history.trashEmptyHint': {
    es: 'Los capítulos y documentos que elimines aparecerán aquí.',
    en: 'Chapters and documents you delete will appear here.'
  },
  'history.deleteForeverMessage': {
    es: '«{title}» se borrará para siempre. Esta acción no se puede deshacer.',
    en: '«{title}» will be gone forever. This action cannot be undone.'
  },
  'history.emptyTrashMessage': {
    es: 'Se eliminarán definitivamente {count} {label}. Esta acción no se puede deshacer.',
    en: '{count} {label} will be permanently deleted. This action cannot be undone.'
  },
  'history.trashKind.chapter': { es: 'Capítulo', en: 'Chapter' },
  'history.trashKind.scene': { es: 'Escena', en: 'Scene' },
  'history.trashKind.note': { es: 'Nota', en: 'Note' }
})

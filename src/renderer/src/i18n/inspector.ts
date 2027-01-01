import { registerStrings } from './index'

registerStrings({
  'inspector.title': { es: 'Inspector', en: 'Inspector' },
  'inspector.chapter': { es: 'Capítulo', en: 'Chapter' },
  'inspector.note': { es: 'Nota', en: 'Note' },
  'inspector.scene': { es: 'Escena', en: 'Scene' },
  'inspector.assistant': { es: 'Asistente', en: 'Assistant' },
  'inspector.aiAssistant': { es: 'Asistente IA', en: 'AI assistant' },
  'inspector.closePanel': { es: 'Cerrar panel', en: 'Close panel' },
  'inspector.noDocument': { es: 'Sin documento activo', en: 'No active document' },
  'inspector.noDocumentHint': {
    es: 'Selecciona una escena, capítulo o nota para editar sus metadatos.',
    en: 'Select a scene, chapter or note to edit its metadata.'
  },
  'inspector.status': { es: 'Estado', en: 'Status' },
  'inspector.summary': { es: 'Resumen', en: 'Summary' },
  'inspector.chapterLabel': { es: 'Capítulo', en: 'Chapter' },
  'inspector.noChapter': { es: 'Sin capítulo', en: 'No chapter' },
  'inspector.tags': { es: 'Etiquetas', en: 'Tags' },
  'inspector.color': { es: 'Color', en: 'Color' },
  'inspector.sceneMetadata': { es: 'Metadatos de escena', en: 'Scene metadata' },
  'inspector.sceneSummaryPlaceholder': {
    es: 'Qué ocurre y qué cambia en esta escena...',
    en: 'What happens and what changes in this scene...'
  },
  'inspector.links': { es: 'Vínculos', en: 'Links' },
  'inspector.pov': { es: 'Punto de vista', en: 'Point of view' },
  'inspector.noPov': { es: 'Sin POV asignado', en: 'No POV assigned' },
  'inspector.location': { es: 'Ubicación', en: 'Location' },
  'inspector.noLocation': { es: 'Sin ubicación', en: 'No location' },
  'inspector.characters': { es: 'Personajes', en: 'Characters' },
  'inspector.addCharacters': { es: 'Añadir personajes', en: 'Add characters' },
  'inspector.plots': { es: 'Tramas', en: 'Plots' },
  'inspector.linkPlots': { es: 'Vincular tramas', en: 'Link plots' },
  'inspector.items': { es: 'Ítems', en: 'Items' },
  'inspector.linkItems': { es: 'Vincular ítems', en: 'Link items' },
  'inspector.dramaticTension': { es: 'Tensión dramática', en: 'Dramatic tension' },
  'inspector.sceneGoal': { es: 'Objetivo de la escena', en: 'Scene goal' },
  'inspector.sceneGoalPlaceholder': { es: 'Qué busca el personaje', en: 'What the character wants' },
  'inspector.conflict': { es: 'Conflicto', en: 'Conflict' },
  'inspector.conflictPlaceholder': { es: 'Qué se opone', en: 'What opposes it' },
  'inspector.outcome': { es: 'Resultado', en: 'Outcome' },
  'inspector.outcomePlaceholder': { es: 'Qué cambia al final', en: 'What changes at the end' },
  'inspector.temporality': { es: 'Temporalidad', en: 'Timeline' },
  'inspector.date': { es: 'Fecha', en: 'Date' },
  'inspector.time': { es: 'Hora', en: 'Time' },
  'inspector.wordGoal': { es: 'Objetivo de palabras', en: 'Word goal' },
  'inspector.noGoal': { es: 'Sin objetivo', en: 'No goal' },
  'inspector.wordGoalPlaceholder': { es: 'Ej. 1200', en: 'E.g. 1200' },
  'inspector.sectionType': { es: 'Tipo de sección', en: 'Section type' },
  'inspector.sectionTypeHint': {
    es: 'Determina cómo se numera al publicar',
    en: 'Determines how it is numbered when publishing'
  },
  'inspector.sectionType.chapter': { es: 'Capítulo (numerado)', en: 'Chapter (numbered)' },
  'inspector.sectionType.prologue': { es: 'Prólogo (sin numerar)', en: 'Prologue (unnumbered)' },
  'inspector.sectionType.epilogue': { es: 'Epílogo (sin numerar)', en: 'Epilogue (unnumbered)' },
  'inspector.sectionType.special': { es: 'Sección especial (sin numerar)', en: 'Special section (unnumbered)' },
  'inspector.chapterSummaryPlaceholder': {
    es: 'Objetivo del capítulo, arco de tensión...',
    en: 'Chapter goal, tension arc...'
  },
  'inspector.scenes': { es: 'Escenas', en: 'Scenes' },
  'inspector.noScenes': {
    es: 'Sin escenas. Añade la primera desde la vista del capítulo.',
    en: 'No scenes. Add the first one from the chapter view.'
  },
  'inspector.researchNote': { es: 'Nota de investigación', en: 'Research note' },
  'inspector.noteSummaryPlaceholder': {
    es: 'Idea principal de esta nota...',
    en: 'Main idea of this note...'
  },
  'inspector.pinNote': { es: 'Fijar nota', en: 'Pin note' },
  'inspector.pinNoteDesc': {
    es: 'Mantén esta nota visible en tu espacio de trabajo.',
    en: 'Keep this note visible in your workspace.'
  },
  'inspector.activity': { es: 'Actividad', en: 'Activity' },
  'inspector.createdOn': { es: 'Creada el', en: 'Created on' },
  'inspector.lastEdit': { es: 'Última edición', en: 'Last edited' },

  'ai.suggestion.1': {
    es: '¿Detectas incoherencias en la cronología de mi novela?',
    en: 'Do you spot inconsistencies in my novel timeline?'
  },
  'ai.suggestion.2': {
    es: 'Resume la trama principal y sus conflictos abiertos.',
    en: 'Summarise the main plot and its open conflicts.'
  },
  'ai.suggestion.3': {
    es: 'Propón tres giros que encajen con el tema.',
    en: 'Propose three twists that fit the theme.'
  },
  'ai.suggestion.4': {
    es: 'Analiza la voz de mi protagonista y cómo hacerla más distintiva.',
    en: 'Analyse my protagonist voice and how to make it more distinctive.'
  },
  'ai.error': { es: 'Error de la IA', en: 'AI error' },
  'ai.literaryAssistant': { es: 'Asistente literario', en: 'Literary assistant' },
  'ai.noProvider': { es: 'Sin proveedor configurado', en: 'No provider configured' },
  'ai.configureAi': { es: 'Configurar IA', en: 'Configure AI' },
  'ai.clearConversation': { es: 'Borrar conversación', en: 'Clear conversation' },
  'ai.project': { es: 'Proyecto', en: 'Project' },
  'ai.manuscript': { es: 'Manuscrito', en: 'Manuscript' },
  'ai.codex': { es: 'Codex', en: 'Codex' },
  'ai.plots': { es: 'Tramas', en: 'Plots' },
  'ai.welcomeTitle': { es: 'Tu editor de confianza', en: 'Your trusted editor' },
  'ai.welcomeText': {
    es: 'Conozco la estructura, los personajes, las tramas y el documento activo. Pregúntame lo que necesites para desbloquear la historia.',
    en: 'I know the structure, the characters, the plots and the active document. Ask me whatever you need to unblock the story.'
  },
  'ai.configureModel': { es: 'Configurar un modelo de IA', en: 'Configure an AI model' },
  'ai.assistant': { es: 'Asistente', en: 'Assistant' },
  'ai.you': { es: 'Tú', en: 'You' },
  'ai.thinking': {
    es: 'Pensando con el contexto de tu novela...',
    en: 'Thinking with the context of your novel...'
  },
  'ai.copied': { es: 'Copiado', en: 'Copied' },
  'ai.copy': { es: 'Copiar', en: 'Copy' },
  'ai.noModel': { es: 'No hay ningún modelo configurado.', en: 'No model is configured.' },
  'ai.openSettings': { es: 'Abrir ajustes', en: 'Open settings' },
  'ai.inputPlaceholder': {
    es: 'Pregunta, planifica o pide ayuda con la escena...',
    en: 'Ask, plan or request help with the scene...'
  },
  'ai.inputPlaceholderNoProvider': {
    es: 'Configura un proveedor para conversar',
    en: 'Configure a provider to chat'
  },
  'ai.inputHint': { es: 'Enter para enviar · Shift+Enter salto', en: 'Enter to send · Shift+Enter newline' },
  'ai.stop': { es: 'Detener', en: 'Stop' },
  'ai.send': { es: 'Enviar', en: 'Send' },
  'ai.disclaimer': {
    es: 'La IA puede equivocarse. Revisa siempre sus propuestas.',
    en: 'AI can be wrong. Always review its suggestions.'
  }
})

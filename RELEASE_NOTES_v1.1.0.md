# NovelCraft 1.1.0

Versión centrada en el códex, la publicación y el pulido de la interfaz en macOS.

## Novedades

### 🎬 Sucesos en el códex

Nueva categoría junto a personajes, lugares y objetos. Cada suceso guarda:

- **Tipo** — batalla, muerte, revelación, viaje, político, romance, catástrofe, ritual, encuentro u otro.
- **Importancia narrativa** — menor, notable, mayor o clave.
- **Estado** — planeado, escrito o descartado.
- **Cuándo y duración** — momento de la historia en texto libre.
- **Lugar y participantes** — enlazados a las fichas de lugares y personajes.
- **Punto de vista**, **causa** y **consecuencias**.
- Etiquetas y color de ficha, como el resto del códex.

Los sucesos aparecen en la ficha rápida, en la paleta de comandos y en el contexto que recibe la IA. El proyecto de ejemplo incluye tres sucesos de muestra.

### 📖 Prólogo, epílogo y secciones sin numerar

Cada capítulo puede marcarse como **capítulo numerado**, **prólogo**, **epílogo** o **sección sin numerar**. La numeración al publicar respeta esa elección: el prólogo no consume el número 1 y los capítulos empiezan donde deben.

### 🍎 Menú nativo en macOS

La barra de menú del sistema incluye ahora **Archivo, Edición, Ver, Ayuda y Ventana**, traducidos según el idioma del sistema operativo:

- **Archivo** — Nueva novela, Abrir biblioteca, Importar proyecto, Copias de seguridad.
- **Ver** — cambio de vista, paleta de comandos y pantalla completa.
- **Ayuda** — guía de uso, recorrido de bienvenida, repositorio y Ko-fi.

## Mejoras

- **Menú contextual unificado** — el menú flotante al seleccionar texto desaparece; sus opciones de formato (negrita, cursiva, subrayado, resaltar) pasan al menú contextual, junto a las acciones de IA.
- **Acción de IA intercambiable** — el diálogo permite cambiar de acción con un desplegable en lugar de quedar fijado a la que abrió el diálogo.
- **Fondo oscuro liso** — eliminada la capa de ruido que se percibía como píxeles en el tema oscuro.
- **Barra de título en macOS** — el icono y el nombre de la app quedan centrados respecto a los botones de tráfico y se desplazan al borde en pantalla completa.
- **Biblioteca más compacta** — cabecera más estrecha y sin el botón de proyecto de ejemplo.

## Correcciones

- Las entradas del menú abren lo que corresponde: Nueva novela abre el formulario, Importar lanza el diálogo, Acerca de va a su pestaña y Guía de uso abre la guía.
- La ficha rápida de los sucesos ya no muestra etiqueta y valor pegados.
- El nombre del proyecto queda junto al nombre de la app en la barra de título.

## Instalación

Descarga el instalador de tu plataforma desde la página de releases. Tus proyectos y ajustes existentes se conservan; los proyectos creados con versiones anteriores se cargan sin migración manual.

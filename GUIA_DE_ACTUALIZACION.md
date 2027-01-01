# JJTV Studio · guía de actualización

## Abrir el editor

Usa Node 24 LTS, npm, Git y GitHub CLI. Instala Chrome para la prueba de navegación y Poppler para trabajar con PDF. En Linux, comprueba que esté disponible `pdftoppm`.

```bash
npm ci
npm run studio
```

Abre http://127.0.0.1:4317 desde la misma computadora. Si ya está ocupado usa `STUDIO_PORT=4327 npm run studio`. El siguiente puerto queda reservado para la vista previa. Termina con Ctrl+C. No redirijas estos puertos hacia Internet.

## Contenido y traducción

1. En **Contenido** selecciona una sección, abre una ficha o pulsa **Nueva ficha**. El ID es permanente. Usa minúsculas ASCII, números y guiones.
2. Completa título y descripción en ambos idiomas. El orden menor se muestra primero dentro del mismo nivel de destacado. Los campos bilingües opcionales se rellenan en pareja o se dejan en blanco.
3. Guarda como **Borrador**. **Público** indica que se incluirá en la próxima preparación. Guardar no crea commits ni envía archivos.
4. Usa las vistas de ancho normal y móvil para revisar el texto. La composición completa se revisa en la vista previa después de preparar. Duplica una ficha para reutilizar sus apartados y revisa todos los datos heredados.
5. Para la biografía usa una ficha por bloque. Usa Añadir apartado, punto o enlace. El JSON solo está en Avanzado y sustituye el formulario. Las citas se escriben sin HTML. Los enlaces se guardan como objeto con etiqueta y URL. Los bloques de artículos admiten el formato indicado en el README.
6. En **Perfil y redes** actualiza presentación, nacionalidad, disponibilidad, título, SEO, color y canales. Desactiva Tel y WhatsApp juntos si deseas ocultar el número. Revisa cualquier enlace personalizado que también lo contenga.

Para una ficha de libro usa el estado de lectura, el autor, las categorías, las notas y los campos adicionales `rating` de 0 a 5, `progress` de 0 a 100 y `favorite` booleano. La consulta por ISBN, autor o título envía solo el término a Open Library. Confirma la edición y completa los datos manualmente si el servicio no responde.

En **Música** abre la importación y elige un CSV, JSON o archivo de texto de Takeout descomprimido de hasta 10 MB. También puedes pegar enlaces. Selecciona una entrada cada vez y comprueba si corresponde a música. Usa categoría para el tipo de escucha, etiquetas para género y el campo de autor para el artista. El análisis de enlaces se hace en el navegador. No se conecta a tu cuenta de Google.

## Certificados y multimedia

- Examina los originales en **Evidencias**. Los PDF se convierten en imágenes por página. Cargar un PDF en **Multimedia** lo conserva en almacenamiento privado.
- Gira la página si corresponde. En el lienzo arrastra para conservar un rectángulo o usa **Censurar selección** para sustituir píxeles. Repite sobre cada campo sensible. Reiniciar vuelve a la imagen de origen.
- Guarda el extracto, vuelve a abrirlo en **Multimedia** y examina los bordes, firmas, rostros, identificadores, direcciones, QR y datos de terceros. No apruebes el documento si queda alguna duda. Se guarda un WebP nuevo sin metadatos originales. Para varias páginas importa cada extracto por separado.
- Tras aprobarlo selecciona la imagen en Galería. El texto alternativo de la ficha se redacta en ambos idiomas. El campo PDF se reserva para documentos ya revisados manualmente. Un PDF original nunca se aprueba en Studio.
- En **Credenciales** elige curso, diploma, certificación o logro y especifica el tipo en categoría. Registra emisor, idioma, participación o aprobación, fecha con la precisión disponible y, si está autorizada, la URL pública. Usa los mismos nombres de tecnologías que en los proyectos. Marca los casos en Proyectos relacionados.
- Las copias de la biblioteca son privadas por defecto. Sus nombres son etiquetas editoriales. Las rutas públicas se basan en el contenido. Retira las referencias antes de eliminar una ficha multimedia. Los archivos añadidos directamente a public fuera del editor se administran manualmente con Git.

## Currículums

Selecciona uno de los seis perfiles, cambia el texto o la selección de proyectos, experiencia, credenciales, tecnologías y contacto. Una selección vacía de proyectos, experiencia o credenciales recupera la selección automática. Tel requiere permiso tanto en el perfil como en ese CV. Guarda y regenera. Esto también materializa el catálogo público en el árbol de trabajo local. Revisa PDF y DOCX, con especial atención a saltos de página, nombres largos y enlaces. El PDF usa Helvetica occidental. Para otros alfabetos habrá que incrustar otra fuente.

## Copias y recuperación

Studio guarda el estado editorial en `private/studio/state.json`. Si existe, tiene preferencia sobre el catálogo del repositorio. Evita editar ambos a la vez. Antes de cambiar de equipo o actualizar desde otro equipo, guarda una copia externa protegida de private y Evidencia y concilia los cambios manualmente. La exportación JSON de **Historial** incluye solo las fichas públicas y el perfil sin canales ocultos. No contiene archivos binarios. Revisa el texto antes de compartirlo.

Cada escritura de estado conserva la versión anterior con fecha, operación, datos de origen y un resumen SHA-256 en el nombre. **Historial** permite restaurar las últimas 100 versiones. Al restaurar se conserva el estado reemplazado. La biblioteca retiene los archivos por hash. Una restauración cambia el estado local. Para verla en producción vuelve a preparar y publicar. Las copias locales no protegen contra pérdida del disco.

## Publicar

1. Sincroniza main antes de comenzar. Comprueba `git status -sb` y `gh auth status`. Resuelve cambios ajenos por separado.
2. En **Publicación**, prepara el contenido, revisa las diferencias JSON y la lista de archivos. La preparación escribe en la copia local, genera los CV, ejecuta verificaciones y consulta npm.
3. Activa la vista previa y abre el enlace de loopback. Revisa escritorio y móvil, las dos traducciones, vCard, CV y documentos. Usa `git diff` para inspeccionar cualquier archivo adicional.
4. Crea el commit local. Para subirlo escribe **PUBLICAR**. La sesión debe permanecer abierta entre los dos pasos. Se comprueba el remoto y se rechaza una rama divergente.
5. Consulta Actions hasta que termine el flujo del commit correspondiente. Comprueba la URL en una ventana privada. Un 200 por sí solo podría corresponder a la versión anterior.

Si cierras Studio entre commit y envío, comprueba `git log -1 --stat` y el estado de origin/main antes de usar `git push origin main`. Evita force push.

## Novedades 2.1

- En Perfil y redes elige una foto local, ajusta proporción, giro, zoom y desplazamiento. Aprueba el recorte y guarda el perfil. Para sustituirla repite la operación. Para retirarla selecciona Ninguno. La portada recuperará el nudo. La opción Sobre mí permite repetir el retrato. La copia WebP se vuelve a codificar en Studio.
- Elige el tipo de credencial en el selector bilingüe. Una participación o un curso no acreditan por sí mismos una certificación profesional. Abre el extracto en la web para ampliar del 50 al 300 %.
- Para libros usa Galería para la portada, etiquetas para géneros y Apartados para notas públicas. Para música usa enlaces de YouTube, JSON de actividad o CSV con URL o Video ID y columnas opcionales Title, Artist y Genre. Revisa cada entrada antes de guardar. La selección desaparece al salir de Música.
- Si hay commits locales previos, revisa también el historial y el resumen de archivos en Publicación. El envío exige que origin/main coincida con la referencia revisada. Tras enviar, consulta Actions y comprueba que la versión de la web coincide con el commit.

## Google Search Console

En https://search.google.com/search-console añade una propiedad de prefijo de URL con https://jjtviracocha.github.io/PortafolioJJTiconaViracocha/ y elige Etiqueta HTML. Copia solo el valor de content en Perfil y redes → Search Console. Guarda, prepara, revisa y publica. Comprueba la etiqueta en el código fuente de la raíz antes de pulsar Verificar. Conserva el valor tras verificar. En Sitemaps envía sitemap.xml y usa Inspección de URLs para consultar las páginas es/ y en/. La verificación no garantiza indexación.

[Guía oficial de verificación](https://support.google.com/webmasters/answer/9008080?hl=es)

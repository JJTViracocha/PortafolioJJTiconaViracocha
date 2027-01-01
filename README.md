# Julian Viracocha

[Portafolio bilingüe](https://jjtviracocha.github.io/PortafolioJJTiconaViracocha/) · Next.js con Pages Router, TypeScript y exportación estática.

## Desarrollo

Usa Node 24 y npm. Ejecuta `npm ci` y `npm run dev`. Abre http://localhost:3000/es/. Para probar la misma subruta que en Pages ejecuta en una terminal nueva:

```bash
export NEXT_PUBLIC_BASE_PATH=/PortafolioJJTiconaViracocha
export NEXT_PUBLIC_SITE_URL=https://jjtviracocha.github.io$NEXT_PUBLIC_BASE_PATH
npm run verify
npm run preview
```

En otra terminal, exporta la misma variable NEXT_PUBLIC_BASE_PATH y ejecuta `npm run e2e` y `node tests/matrix.mjs` con Chrome instalado. Para probar producción añade TEST_URL con la URL pública sin barra final. La matriz usa las rutas de la última compilación local. Las capturas se guardan en .cache.

## Mantenimiento

- Edita src/content/profile.json para cambiar descripción, nombre, foto y contactos en social. Usa enlaces HTTPS o mailto. No publiques datos que no quieras indexar.
- Ejecuta `npm run content:add -- projects` o sustituye projects por experience, education, skills, certifications, diplomas, courses, achievements, laboratories, books, music, timeline, goals, business, interests, about, contact, publications, testimonials, volunteering, security o blog.
- También puedes duplicar una entrada de src/content/items.json. Usa un id único y estable en minúsculas con guiones, title y body en es y en, y visibility public para mostrarla. Ajusta order, featured, tags, category, status, details y links según src/model.ts. Para habilidades cada etiqueta representa una tecnología.
- Guarda fotos y capturas sin metadatos ni datos sensibles en public/images y añade sus rutas desde /images/ a images o photo. Para credenciales usa document con /documents/certificates/archivo.pdf, issuer y verify. Para libros usa author, progress o rating. Para música enlaza la playlist en links.
- Para artículos crea primero src/content/blog/ID.es.mdx e ID.en.mdx. El lector admite párrafos por línea, encabezados con dos almohadillas, bloques de código delimitados por tres acentos graves y notas con la etiqueta Note. No ejecuta JavaScript ni MDX arbitrario.
- El repositorio es público. draft y hidden solo ocultan entradas en la interfaz. Conserva información confidencial fuera del catálogo y de public. No añadas private ni archivos de entorno a Git.
- Revisa src/cv.ts al cambiar identificadores de proyectos o perfiles. Ejecuta `npm run format`, `npm run verify` y `npm audit`. Revisa los seis PDF de public/documents/cv y el resultado de git diff antes del commit. El generador usa Helvetica con codificación occidental.
- Cada push a main activa .github/workflows/pages.yml. Comprueba los resultados en Actions. Solo se despliega out. Para volver a una versión anterior usa git revert sobre el commit correspondiente y vuelve a subir main.

[Registro de trabajo](docs/PROGRESO.md)

## Fase 2 · JJTV Studio

Ejecuta `npm run studio` y abre http://127.0.0.1:4317. Se recomienda Node 24. El estado privado del editor, si existe, se mantiene por separado del JSON público. Usa un único flujo de edición a la vez. Ejecuta `npm run studio:test` para probar el servidor en un directorio temporal.

Consulta la [guía de actualización y restauración](GUIA_DE_ACTUALIZACION.md), la [arquitectura, seguridad y publicación](docs/OPERACION.md) y el [estado de la fase 2](PROGRESO.md).

La [guía de Studio 2.1](GUIA_DE_ACTUALIZACION.md) explica la edición visual, el recorte, la revisión y Search Console. Inicia con `npm run studio`. Los ejemplos manuales son opcionales.

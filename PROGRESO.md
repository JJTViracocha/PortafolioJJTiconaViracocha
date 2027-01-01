# Fase 2 · Julian Viracocha

El [registro histórico](docs/PROGRESO.md) conserva las decisiones anteriores. La [guía de Studio](GUIA_DE_ACTUALIZACION.md) explica cómo actualizar sin mezclar borradores y contenido público.

- Se verificó el punto de partida 5082edd. Se analizaron los proyectos locales y 17 fotografías. Los originales no están versionados. El inventario permanece en private/inventario.json.
- Se actualizaron los dos idiomas, el perfil, estudios, actividad comercial, casos de estudio, idiomas, objetivos y capacidades. El catálogo incluye dos credenciales digitales y nueve extractos documentales.
- Los seis CV se generan en PDF y DOCX desde el catálogo. El teléfono se excluye por defecto. Se añadió una tarjeta de contacto con QR y vCard.
- Studio usa 127.0.0.1, almacenamiento local, revisión de evidencias, copias y publicación confirmada. Se probaron CRUD, carga, restauración, rechazo de origen externo, CSRF y enlaces simbólicos.
- La primera matriz de la fase 2 pasó las 888 vistas locales. Las capturas y los informes no forman parte del despliegue. Consulta la última ejecución de main en Actions para el estado público.
- Para continuar ejecuta npm run studio y revisa los datos pendientes en [Operación](docs/OPERACION.md).

El ensayo de Studio en un repositorio temporal sin remoto verificó la exclusión de un borrador, la ocultación de los canales telefónicos, la generación, la vista previa y un commit local. Se incorporó una nota técnica bilingüe sobre el inventario y la comparación de CV. El flujo completo de la versión final queda registrado en Actions.

## 2.1 · 1 de enero de 2027

Formularios visuales, recorte, visor, selección musical, perfiles de CV y verificación de versión. Prueba aislada de Studio aprobada. Chrome guardó tres categorías en el estado local. Auditoría inicial de 17 commits y 23 artefactos sin coincidencias en los patrones revisados. Falta confirmar el envío y verificar la versión pública.

### Verificación previa al envío

La preparación de Studio completó TypeScript, ESLint, Prettier, Vitest, exportación estática, 79 HTML, 3343 referencias internas y seis PDF. Chrome recorrió 76 rutas, 912 combinaciones de ancho y tema sin desbordamientos y axe por ruta sin infracciones detectadas. El nuevo visor requirió distinguir el buscador del control de zoom en Playwright. Tras corregir el selector pasó la navegación con teclado. Portada comprobada también en Firefox. Los seis DOCX renderizados con LibreOffice y los seis PDF conservan dos páginas cada uno. npm audit informó cero vulnerabilidades. El usuario confirmó el envío. Verificar Actions y comparar version.json con el SHA de main después de publicar.

### Publicación desde Studio

El envío de fef6f03 desde Studio se confirmó en la ejecución 53153953944 de Actions y en version.json. Los 12 CV y la vCard respondieron. Studio, private, Evidencia y API devolvieron 404. Auditoría ampliada a 25 artefactos sin coincidencias. Lighthouse móvil detectó un enlace sin destino en el visor cerrado. Se difiere su montaje hasta elegir una imagen y se añade una prueba de exportación para detectar enlaces vacíos.

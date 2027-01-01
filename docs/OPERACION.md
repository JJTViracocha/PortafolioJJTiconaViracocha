# Arquitectura y operación

## Datos y renderizado

Next.js Pages Router genera páginas estáticas por idioma. src/model.ts valida datos en Node mediante Zod. src/shared.ts contiene las funciones requeridas por el navegador. src/data.ts carga contenido visible y src/routes.ts construye las rutas. Portfolio y Tools renderizan secciones, galería, navegación, filtros, lectura y CV. El texto se representa como nodos de React.

scripts/generate.ts y scripts/documents.mjs consumen src/cv.ts para producir PDF y DOCX. También generan el QR y la tarjeta vCard. scripts/export.mjs crea feeds, sitemap, robots, idiomas y una política CSP con hashes para los scripts en línea. Las imágenes destacadas tienen variantes adaptativas. Los recursos y los enlaces respetan la subruta de Pages.

## Privacidad y seguridad

Studio usa un servidor de Node independiente. Solo acepta el Host de loopback, comprueba Origin, utiliza un token aleatorio por proceso para JSON y restringe los comandos y las rutas. La vista previa usa otro puerto. Los datos se escriben mediante archivos temporales y renombrado. No sirve el árbol del repositorio. El acceso local presupone una cuenta y un equipo de confianza. No hay autenticación multiusuario ni cifrado del almacenamiento local.

El repositorio es público, incluido el código del editor. GitHub Pages solo sirve out. Los directorios private, Evidencia y .cache se excluyen del control de versiones. No se incluyen originales en los artefactos. Revisa siempre git status y git diff --cached antes de subir. Los detectores de patrones no detectan todos los datos sensibles ni interpretan automáticamente fotografías. Corrige cualquier exposición con una revisión específica y no reescribas el historial sin autorización.

La fecha de nacimiento local se lee desde private/birth. En Actions se usa el secreto cifrado PROFILE_BIRTH para derivar la edad de La Paz en una etapa separada en main. Las solicitudes de cambios no reciben ese secreto. La actualización diaria depende de que GitHub ejecute el flujo programado. El indicador de fecha completa solo tiene efecto durante desarrollo local. El estado civil es opcional en Sobre mí. El teléfono puede aparecer en la ficha de contacto y la vCard. La publicación de un dato deja historial aunque después se oculte.

## Despliegue y SEO

En Settings → Pages el origen es GitHub Actions. El flujo pages.yml usa Node 24, comprueba la subruta, instala dependencias, valida, compila, ejecuta pruebas con Chrome y publica out desde main. El paso final vuelve a probar la web. Si una publicación falla revisa los registros del job concreto. Para revertir un cambio publicado prepara un git revert revisado.

El sitemap contiene las rutas localizadas. Se usan URL canónicas, hreflang, Open Graph y JSON-LD. En Google Search Console añade una propiedad de prefijo de URL con la dirección completa de Pages, incluida la subruta y barra final. Si usas verificación HTML, coloca el archivo de verificación suministrado por Google en public, confirma que puede ser público, publica y completa la verificación. Envía sitemap.xml de esa propiedad. La indexación depende del buscador. En Pages el robots.txt de una subruta no sustituye al del dominio raíz.

## Pendientes del autor

Confirmar si interesa mostrar fotografía, material histórico escolar adicional, libros, música, artículos y certificados nuevos. La institución de secundaria sigue la denominación facilitada por el autor. El diploma respalda el bachillerato y su emisión, sin precisar fecha de ingreso. Las previsiones universitarias no son títulos obtenidos. No se atribuye el certificado de pedagogía sin nombre. No se presupone titularidad de negocios, nivel CEFR ni empleo remunerado por los ejercicios.

La versión 2.1 incorpora verificación por etiqueta en la raíz desde Perfil y redes. Consulta la guía de actualización. El artefacto incluye version.json con el SHA de Actions. Studio exige confirmación adicional para incluir commits locales previos y comprueba la referencia remota antes de enviar.

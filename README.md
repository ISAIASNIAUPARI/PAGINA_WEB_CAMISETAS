# LAMS STUDIO — tienda de camisetas

Sitio público + panel de edición (`/admin`) en un solo proyecto **Next.js 16 + TypeScript + Tailwind v4**, desplegado en Vercel desde este repo.

## Estructura

| Carpeta | Qué hay |
|---|---|
| `app/` | Rutas: `/` (tienda), `/carrito`, `/privacidad`, `/admin`, `/admin/login`, y `api/` (login, guardar, subidas, chat) |
| `components/site/` | Secciones del sitio. Cada una recibe `data` y un `onChange` opcional (solo en `/admin`) |
| `components/editable/` | Capa de edición en línea: textos (`Txt`), cambiar imagen/video, campos de precio/enlace |
| `components/motion.tsx` | Animaciones propias (entradas al hacer scroll, titulares por palabras, parallax, inclinación 3D, botones magnéticos) |
| `content/*.json` | **Todo el contenido del sitio.** El panel `/admin` guarda aquí con un commit |
| `public/images/` | Fotos de producto optimizadas (WebP) — viven en el repo, no en Cloudinary |
| `cloudinary-manifest.json` | Videos y modelo 3D que viven en Cloudinary (public_id, versión, transformaciones) |
| `source-originals/` | Diseño original de Claude Design y archivos fuente sin comprimir (no se despliega) |

## Desarrollo

```bash
npm install
npm run dev   # abrir http://localhost:3000 (no 127.0.0.1)
```

`.env.local` mínimo para probar el admin en local: `ADMIN_PASSWORD=lo-que-quieras`.

## Variables de entorno (Vercel → Settings → Environment Variables)

| Variable | Valor |
|---|---|
| `ADMIN_PASSWORD` | contraseña del panel |
| `GITHUB_TOKEN` | token fine-grained, solo este repo, permiso **Contents: Read and write** |
| `GITHUB_OWNER` | `ISAIASNIAUPARI` |
| `GITHUB_REPO` | `PAGINA_WEB_CAMISETAS` |
| `GITHUB_BRANCH` | `main` |
| `CLOUDINARY_CLOUD_NAME` | `foewxv45` |
| `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | del panel de Cloudinary |
| `N8N_WEBHOOK_URL` | (opcional) respaldo si en Configuración la URL del chat queda vacía |

## Cómo funciona el panel (mismo sistema que La Gloria Familia Unida)

- **Barra superior:** 🖥️/📱 (vista escritorio o marco de teléfono real), ☰ Organizar página (ordenar, ocultar, **+ Nueva sección** desde 5 plantillas: llamada a la acción, tarjetas con precio, bloque de texto, galería, preguntas frecuentes), 🎨 Personalizar tema (3 colores), ⚙️ Configuración (botón de WhatsApp: enlace, mensajes y segundos; asistente n8n: URL del webhook, textos; tienda: envío), Guardar y Salir.
- **Sidebar:** clic en cualquier texto para editarlo con color, tamaño (escritorio/móvil) y grosor; clic en una foto para cambiarla o elegir su punto focal; clic en un video para cambiarlo; clic en el visor 3D para subir otro `.glb` (máx. 40 MB); clic en una red social para cambiar su URL y logo; "⚙ Datos" en cada producto para precio, color y etiqueta.
- **Botones de la portada:** se arrastran libremente con líneas guía (posición distinta para escritorio y móvil).
- **Guardar** crea un commit con los `content/*.json` cambiados → Vercel redespliega solo en ~1 minuto.

Las imágenes que se suben desde el panel se comprimen en el navegador y van a Cloudinary; videos y modelos 3D suben directo navegador → Cloudinary (sin pasar por el límite de 4.5 MB de Vercel).

## Origen del panel (Webcraft)

El panel `/admin` de este repo es la versión más completa del sistema Webcraft, construido en tres etapas:

1. **Nieve Artesanal** (agosto 2026): primer panel. Edición en línea estilo Wix, guardado por commit a GitHub y medios en Cloudinary. Definió el comportamiento de las fases B, C y D.
2. **La Gloria Familia Unida** (septiembre 2026): primer proyecto con el protocolo unificado en Next.js + Tailwind. Sumó organizar secciones, plantillas, punto focal, tema de 3 colores y vista móvil.
3. **LAMS STUDIO** (este repo): fase E completa (barra superior + sidebar de edición + preview de solo lectura), color y tamaño por texto, botones libres en la portada, visor 3D editable, WhatsApp y chat n8n configurables.

Los repos de esos dos proyectos anteriores ya no existen; todo su aprendizaje quedó en este código.

### Colores del panel

Los colores del panel viven solos en `app/admin-colors.css` (tokens `admin-*`), separados de los de la web. Cambiarlos no afecta la tienda ni el "Personalizar tema". Paleta actual (marca Arte Creativo, anuncios aprobados): celeste `#E8F1FD`, líneas `#DBE9FB`, azul marino `#062A52`, azul `#0B62C4`, dorado `#FFB619`; el verde `#1F8A5B` se conserva como confirmación de cambios.

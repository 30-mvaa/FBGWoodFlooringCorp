# Despliegue de FBG Wood Flooring Corp en Cloudflare Workers

Estos archivos convierten el repo en un sitio estático servido por el Worker
`fbgwoodflooringcorp` mediante **Workers Static Assets**.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `wrangler.jsonc` | Configuración de Wrangler: nombre del Worker y carpeta de assets. |
| `.assetsignore` | Evita publicar `wrangler.jsonc`, `package.json`, `node_modules`, etc. como parte del sitio. |
| `package.json` | Fija la versión de Wrangler que usan los builds y añade `npm run deploy`. |

## Pasos en el repo

1. Copia `wrangler.jsonc`, `.assetsignore` y `package.json` a la **raíz** del repo `FBGWoodFlooringCorp`.
2. Verifica que `index.html` esté en la raíz del repo (junto a `wrangler.jsonc`).
   - Si tus archivos están en `public/` o `dist/`, cambia `"directory": "."` por
     `"directory": "./public"` o `"directory": "./dist"` en `wrangler.jsonc`.
3. Haz commit y push a `main`.

## Pasos en el dashboard

1. Workers & Pages → `fbgwoodflooringcorp` → **Settings → Builds**.
2. **Deploy command**: `npx wrangler deploy` (sin punto final, sin espacios al final).
3. **Preview command**: `npx wrangler versions upload`.
4. **Build command**: déjalo vacío.
5. Guarda y reconecta el repositorio `FBGWoodFlooringCorp` (el trigger anterior fue eliminado).
6. Lanza un build nuevo (push a `main` o **Retry** en la pestaña **Builds**).

## Prueba local (opcional)

```sh
npm install
npm run dev      # http://localhost:8787
npm run deploy   # despliegue manual
```

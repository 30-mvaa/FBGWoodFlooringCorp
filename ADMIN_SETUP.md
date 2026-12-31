# Portal administrativo — FBG Wood Flooring Corp.

## Acceso

La ruta del portal es `/admin.html`. El enlace de acceso se encuentra en el logotipo. El panel está protegido por un flujo de correo + código OTP entregado por Telegram.

Ocultar la URL o el enlace no es seguridad. La autorización real se realiza en las Edge Functions de Supabase mediante una lista permitida del correo del propietario, un código de un solo uso y una sesión validada en el servidor.

## Funciones implementadas

- Solicitud de código OTP (`admin-request-otp`).
- Verificación de código y creación de sesión (`admin-verify-otp`).
- Validación y revocación de sesión (`admin-check-session`).
- Generador de recibos PDF en español e inglés.
- Generador de presupuestos PDF en español e inglés, con conceptos, área en ft², tarifa por ft², descuento y total.
- Descarga y opción de compartir el PDF desde el navegador.

El panel actual no incluye CRM, registro de clientes, historial de documentos ni almacenamiento de PDFs en Supabase.

## Configuración pública del navegador

`admin-config.js` contiene solamente:
- `supabaseUrl`
- `supabaseAnonKey` (publishable key pública)

Nunca colocar aquí `service_role`, token de Telegram, `OTP_HASH_SECRET` ni claves privadas.

## Secretos de Supabase

Configurar en Supabase Edge Function Secrets:

- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`
- `OTP_HASH_SECRET`

El correo autorizado está fijado actualmente a `fbgwflooring@gmail.com` en las funciones de solicitud y verificación. Cambiarlo requiere actualizar ambos archivos y desplegar nuevamente.

## Base de datos

La migración `supabase/migrations/20261204000100_admin_otp_sessions.sql` crea las tablas privadas de desafíos OTP y sesiones, activa RLS y no crea políticas para `anon` ni `authenticated`.

Antes de aplicar la migración en el proyecto remoto, inspeccionar las tablas existentes y comparar sus columnas. No ejecutar `db push` a ciegas si ya existen tablas creadas manualmente.

## Despliegue

```bash
supabase login
supabase link --project-ref mkwbrfggdasbnumuxnwj
supabase db push
supabase secrets set TELEGRAM_BOT_TOKEN='NEW_BOT_TOKEN'
supabase secrets set TELEGRAM_CHAT_ID='PRIVATE_CHAT_ID'
supabase secrets set OTP_HASH_SECRET='NEW_RANDOM_SECRET'
supabase functions deploy admin-request-otp
supabase functions deploy admin-verify-otp
supabase functions deploy admin-check-session
```

Ejecutar comprobaciones:

```bash
deno check --config supabase/functions/admin-request-otp/deno.json supabase/functions/admin-request-otp/index.ts
deno check --config supabase/functions/admin-verify-otp/deno.json supabase/functions/admin-verify-otp/index.ts
deno check --config supabase/functions/admin-check-session/deno.json supabase/functions/admin-check-session/index.ts
```

## Pruebas de seguridad

- Solicitar OTP para el correo autorizado y para uno no autorizado; la respuesta pública no debe revelar cuál está permitido.
- Probar código incorrecto, expirado y reutilizado.
- Probar cinco intentos fallidos y el límite de solicitudes.
- Comprobar sesión válida, sesión expirada y cierre de sesión.
- Confirmar que abrir `/admin.html` sin una sesión válida no permite mostrar el dashboard.
- Confirmar que ninguna clave privada aparece en archivos estáticos ni en el repositorio.

---

## Contabilidad, presupuestos y comprobantes (Google Sheets)

Desde esta versión el panel guarda presupuestos, deudas y pagos en **Google Sheets**.

- Función nueva: `supabase/functions/admin-data` (valida la sesión del panel en cada operación y habla con Google Sheets desde el servidor).
- Hojas que crea sola, con encabezados: `Presupuestos`, `Deudas`, `Pagos`.
- Las credenciales de Google viven únicamente como secretos de Supabase. Nunca van en el navegador ni en GitHub.
- Los saldos, el estado de cada deuda y los vencimientos se **recalculan siempre desde la hoja Pagos**: si alguien edita a mano los saldos en Google Sheets, el sistema los corrige al leer.
- Los movimientos no se borran: un pago registrado no se elimina; los registros llevan un identificador único y reintentar una operación nunca duplica.

### Configuración (una sola vez)

1. **Google Cloud** (console.cloud.google.com): crear un proyecto y activar **Google Sheets API**.
2. **IAM y administración → Cuentas de servicio → Crear**. Nombre sugerido: `fbg-sheets`. No necesita roles. En la pestaña **Claves → Agregar clave → JSON** se descarga un archivo `.json`. No lo subas a GitHub.
3. Crear una hoja de cálculo vacía en Google Sheets (por ejemplo «FBG – Contabilidad») y **compartirla con el correo de la cuenta de servicio** (campo `client_email` del JSON) con permiso de **Editor**.
4. Copiar el ID de la hoja: está en la URL, entre `/d/` y `/edit`.
5. Guardar los secretos en Supabase (el segundo comando lee el archivo sin mostrarlo):

```bash
supabase secrets set GOOGLE_SHEET_ID='ID_DE_LA_HOJA'
supabase secrets set GOOGLE_SERVICE_ACCOUNT_JSON="$(cat ~/Downloads/NOMBRE-DEL-ARCHIVO.json)"
```

6. Publicar la función (igual que las demás):

```bash
supabase functions deploy admin-data
```

   Si Docker no está abierto, agregar `--use-api`.

7. Borrar el `.json` descargado de la computadora cuando termine.

### Pruebas automáticas

```bash
node supabase/functions/admin-data/core.test.mjs     # reglas de negocio (saldos, pagos, duplicados)
node supabase/functions/admin-data/sheets.test.mjs   # cliente de Google Sheets contra una API simulada
```

### Flujo

Presupuesto → aprobado → «Generar cuenta por cobrar» (Contabilidad) → pago (parcial o total) → saldo automático → comprobante (Service receipts) → todo queda en Google Sheets.

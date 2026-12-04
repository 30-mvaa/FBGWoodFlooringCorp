# Portal administrativo FBG

El portal inicial está en `/admin.html`. Esta ruta no se enlaza desde la navegación pública. Ocultar el enlace **no es una medida de seguridad**: el acceso real debe validarse siempre en el servidor.

## Estado actual

- Interfaz de acceso por correo + código OTP.
- Diseño inicial del panel con módulos previstos: clientes, presupuestos, recibos PDF e historial.
- Cliente preparado para llamar a las funciones Supabase `admin-request-otp` y `admin-verify-otp`.
- La autenticación todavía no está operativa: faltan las funciones de servidor, la base de datos y la configuración del proyecto.

## Requisitos para activar el acceso

1. Crear un proyecto Supabase (no hace falta comprar un dominio para desarrollarlo localmente).
2. Crear un bot con BotFather y abrir una conversación con él desde la cuenta Telegram que recibirá los códigos.
3. Configurar en el servidor, nunca en archivos públicos, los secretos: correo administrador autorizado, Telegram bot token, Telegram chat ID, Supabase service-role key y secreto de firma de sesión.
4. Crear las funciones Edge para emitir y verificar OTP. Los códigos deben guardarse como hash, expirar en 5–10 minutos, ser de un solo uso, limitar intentos y solicitudes, y responder de forma genérica para no revelar si un correo está autorizado.
5. Proteger cada operación de clientes/documentos con una sesión verificada en el servidor y políticas RLS de mínimo privilegio.

## Configuración del navegador

Cuando exista el proyecto Supabase, editar `admin-config.js` y completar únicamente:
- `supabaseUrl`
- `supabaseAnonKey` (clave pública anon/publishable)

No incluir `service_role`, token de Telegram, contraseñas ni secretos en este archivo ni en GitHub.

## Prueba local

Servir la carpeta con un servidor estático local y abrir `/admin.html`. No abrir el archivo directamente con `file://`, porque las llamadas HTTP del navegador requieren un origen local.

## Próxima etapa

Implementar el esquema SQL y las funciones Edge de OTP/sesión; luego construir CRUD de clientes, presupuestos, generación de PDF, envío de correo y enlaces de WhatsApp. El envío de PDF por WhatsApp requiere integración oficial de WhatsApp Business; un enlace `wa.me` por sí solo no adjunta documentos.

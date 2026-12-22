# Cuentas para la etapa 3: Supabase y Vercel

Pasos para Marcus. No hay que instalar nada ni escribir código. Toma unos 15 minutos.

**Regla de oro:** las claves secretas nunca se pegan en el chat. Solo se pegan en las
pantallas que se indican aquí.

Los nombres de los botones pueden cambiar un poco con el tiempo. Si algo no coincide,
mándale una captura de pantalla a Claude Code y sigue desde ahí.

## Antes de empezar

1. Abre el pull request en GitHub: <https://github.com/MarcusPicazo/invitaciones/pull/1>.
2. Baja hasta el final y aprieta el botón verde **Merge pull request**. Luego **Confirm merge**.

Esto es necesario: Vercel publica lo que está en la rama principal, y hasta que apruebes
el pull request esa rama no tiene la plataforma.

## Parte 1 — Vercel (publica la página)

1. Entra a <https://vercel.com/signup>.
2. Elige **Hobby** (el plan gratis) y escribe tu nombre.
3. Aprieta **Continue with GitHub** y acepta.
4. Ya dentro, aprieta **Add New…** y luego **Project**.
5. En la lista "Import Git Repository" busca **invitaciones** y aprieta **Import**.
   - Si no aparece: aprieta **Adjust GitHub App Permissions**, elige el repositorio
     `invitaciones`, aprieta **Save** y regresa.
6. No cambies nada en la pantalla de configuración. Aprieta **Deploy**.
7. Espera uno o dos minutos. Cuando aparezca la felicitación, aprieta **Continue to Dashboard**.
8. Copia la dirección que termina en `.vercel.app` (está bajo "Domains").
9. Pégala en el chat de Claude Code. Esa dirección no es secreta.

Desde ese momento, cada cambio aprobado se publica solo.

> El plan Hobby es para proyectos personales. Cuando empieces a cobrar, Vercel pide pasar
> al plan Pro (20 dólares al mes). No hace falta todavía.

## Parte 2 — Supabase (cuentas, base de datos y fotos)

1. Entra a <https://supabase.com/dashboard/sign-up>.
2. Aprieta **Continue with GitHub** y acepta.
3. Si te pide crear una organización: ponle tu nombre, deja el plan **Free** y aprieta
   **Create organization**.
4. Aprieta **New project** y llena:
   - **Project name:** `invitaciones`
   - **Database password:** aprieta **Generate a password**. Guárdala en tu gestor de
     contraseñas. No la pegues en el chat.
   - **Region:** `East US (North Virginia)`. Es la más cercana a donde Vercel corre la página.
5. Aprieta **Create new project** y espera unos dos minutos.
6. En el menú de la izquierda entra a **Project Settings** (el engrane) y luego a **Data API**.
   Copia el **Project URL** (se ve como `https://abcdefgh.supabase.co`).
7. Pega esa dirección en el chat de Claude Code. No es secreta.

### Darle acceso a Claude Code para crear las tablas

8. Arriba a la derecha aprieta tu foto y entra a **Account preferences**.
9. En el menú de la izquierda entra a **Access Tokens**.
10. Aprieta **Generate new token**, ponle de nombre `Claude Code` y aprieta **Generate token**.
11. Copia el token. Solo se muestra una vez.
12. Avisa en el chat: "ya tengo el token". Claude Code te mostrará **una tarjeta segura**
    dentro de la conversación. Pega el token **en esa tarjeta**, no en el chat.
13. Claude Code también te mostrará una tarjeta para permitir la conexión con Supabase.
    Aprieta **Aprobar**.

Con ese token Claude Code crea las tablas y las reglas de seguridad. Nunca ve el token:
queda guardado en la configuración del entorno. Puedes borrarlo cuando quieras desde la
misma pantalla de **Access Tokens**.

## Parte 3 — Conectar Vercel con Supabase

Las claves del proyecto se guardan en Vercel, que es donde corre la página.

1. En Supabase: **Project Settings** → **API Keys**.
2. Deja esa pestaña abierta. Vas a copiar dos claves: la **Publishable key** y la
   **Secret key** (aprieta **Reveal** para verla).
3. En otra pestaña abre Vercel, entra al proyecto **invitaciones** → **Settings** →
   **Environment Variables**.
4. Agrega estas tres, una por una (nombre a la izquierda, valor a la derecha) y aprieta
   **Save** en cada una:

   | Nombre (cópialo tal cual)              | Valor                               |
   | -------------------------------------- | ----------------------------------- |
   | `NEXT_PUBLIC_SUPABASE_URL`             | El Project URL del paso 6           |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | La Publishable key                  |
   | `SUPABASE_SECRET_KEY`                  | La Secret key. Marca **Sensitive**. |

5. Avisa en el chat: "ya puse las variables en Vercel".

La **Secret key** da acceso total a la base de datos. Solo vive en Vercel: no la pegues en
el chat, ni en un correo, ni en ningún otro lado.

## Más adelante en la etapa 3 — Entrar con Google

Para el botón "Entrar con Google" hace falta registrar la plataforma en Google Cloud.
Claude Code dará esos pasos cuando el inicio de sesión por correo ya funcione, porque
necesitan una dirección que todavía no existe.

## Qué no hace falta

- No hace falta tarjeta de crédito en ninguna de las dos cuentas.
- No hace falta tocar la configuración de la base de datos: Claude Code crea todo.

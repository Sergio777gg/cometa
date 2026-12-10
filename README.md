# CoMeta

CoMeta es una aplicación web académica para organizar proyectos, asignar tareas y seguir el avance de los equipos. La entrega full stack conecta la interfaz React con una API REST en NestJS y almacena los datos en PostgreSQL.

## Ejecutar en VS Code

Necesitas Node.js 22.12 o posterior, npm, PostgreSQL y un navegador. Abre esta carpeta en VS Code. Los comandos usan PowerShell. En Bash, usa `npm` y copia el archivo de ejemplo con `cp .env.example .env` si todavía no existe `.env`.

### 1. Crear la base de datos

En pgAdmin o en `psql`, con una cuenta administradora de PostgreSQL, crea un usuario de aplicación y una base de datos. Sustituye `TU_CLAVE_LOCAL` por la contraseña que elijas y ejecuta las dos sentencias por separado.

```sql
CREATE ROLE cometa LOGIN PASSWORD 'TU_CLAVE_LOCAL';
CREATE DATABASE cometa OWNER cometa;
```

### 2. Preparar e iniciar la API

Desde la raíz del proyecto, abre una terminal integrada.

```powershell
cd back
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm.cmd ci
npm.cmd run build
```

Edita `back/.env` y completa `DATABASE_URL` con los datos de PostgreSQL. Codifica los caracteres especiales de la contraseña en la URL, por ejemplo `@` como `%40`. Define `SEED_PASSWORD` con una contraseña local de 12 a 128 caracteres para las cuentas de prueba. Ejecuta estos comandos en la misma terminal.

```powershell
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd start
```

La API escucha en `http://127.0.0.1:3000/api`. La carga inicial crea cinco cuentas, cuatro proyectos y doce tareas en PostgreSQL. La migración y la carga se registran en la base de datos y pueden volver a ejecutarse. La contraseña de las cuentas se fija en la primera carga de datos.

### 3. Iniciar la interfaz

Abre otra terminal desde la raíz.

```powershell
cd front
npm.cmd ci
npm.cmd start
```

Abre [CoMeta en el navegador](http://127.0.0.1:5173/). Para verificar el compilado, ejecuta `npm.cmd run build` y `npm.cmd run preview -- --host 127.0.0.1 --port 5173` desde `front/`, con la API en marcha y el servidor de desarrollo detenido.

### Configuración

| Variable | Archivo | Uso |
| --- | --- | --- |
| `DATABASE_URL` | `back/.env` | URL de PostgreSQL, obligatoria. |
| `SEED_PASSWORD` | `back/.env` | Contraseña local de las cuentas de prueba. Se requiere al cargar los datos iniciales por primera vez. |
| `HOST`, `PORT` | `back/.env` | Dirección y puerto de NestJS. Por defecto, `127.0.0.1:3000`. |
| `APP_ORIGIN` | `back/.env` | Origen web permitido para escrituras. El ejemplo configura `http://127.0.0.1:5173`. Si queda vacío, se usa el origen de la solicitud proxy. |
| `COOKIE_SECURE` | `back/.env` | Configura `true` al servir la aplicación bajo HTTPS. |
| `API_PROXY_TARGET` | `front/.env` | Destino del proxy de Vite. Por defecto, `http://127.0.0.1:3000`. |
| `VITE_API_URL` | `front/.env` | URL de la API desde React en el mismo origen. Por defecto, `/api`. |

El ejemplo de `front/.env` es opcional para los puertos indicados. Al servir el frontend compilado desde otro servidor, publica `front/dist`, reenvía `/api` a NestJS y configura la devolución de `index.html` para las rutas de React.

## Cuentas de prueba

Desde el inicio de CoMeta, elige **Iniciar sesión**. Una instalación nueva utiliza las cuentas de la tabla y la contraseña configurada en `SEED_PASSWORD` al cargar los datos iniciales. Si ya utilizas una base existente con una cuenta administradora personalizada, entra con el correo asignado en esa base. También puedes elegir **Crear cuenta** y registrarte con tu propio correo y contraseña. La cuenta nueva inicia sesión como integrante.

| Cuenta | Rol y alcance |
| --- | --- |
| `valentina@cometa.test` | Administración. Crea proyectos, designa líderes y administra todos los proyectos, equipos y tareas. |
| `mateo@cometa.test` | Líder. Gestiona las tareas y el equipo de los proyectos que lidera. |
| `laura@cometa.test`, `andres@cometa.test`, `sofia@cometa.test` | Integrantes. Consultan sus proyectos y sus propias tareas y pueden cambiar el estado de las que tienen asignadas. |

Para ascender a alguien a líder, entra como administrador, abre **Usuarios** y cambia su rol a **Líder de proyecto**. Luego puedes designarlo al crear o editar un proyecto. Para volver a integrante, primero designa a otra persona en los proyectos que lidera.

## Recorrido de demostración

1. Entra con la cuenta de administración. En **Resumen**, abre **Tareas vencidas** y filtra por Andrés López. La primera carga de datos crea dos tareas abiertas vencidas. También puedes combinar **Portal estudiantil**, **Completada** y **Alta** para encontrar **Recopilar requisitos de estudiantes**.
2. Pulsa **Nuevo proyecto** e intenta guardar el formulario vacío. Corrige los campos, designa a Mateo y añade a Laura al equipo. Abre el proyecto creado.
3. Cierra sesión y entra como Mateo. Crea una tarea asignada a Laura. Prueba una fecha anterior a hoy y corrígela. Edita el proyecto y guarda un segundo integrante. Vuelve a editar e intenta retirar a Laura con su tarea aún asignada para mostrar el conflicto.
4. Entra como Laura y marca la tarea **Completada**. Abre **Historial** para ver quién cambió el estado y cuándo. Recarga y comprueba que se conservan el estado, el historial y el avance del proyecto. Desde esa misma cuenta, abre `/proyectos/biblioteca` para ver un acceso restringido y `/proyectos/no-existe` para ver un recurso inexistente.
5. Vuelve a entrar como Mateo. Edita el título de la tarea, comprueba el cambio y elimina la tarea. Después elimina el proyecto de prueba. Un proyecto con tareas también se puede eliminar previa confirmación, lo cual elimina sus tareas e historial de forma conjunta.

## Arquitectura y reglas

React, React Router y Vite mantienen la navegación y las vistas de resumen, proyectos y tareas. NestJS usa el mismo entorno Node.js y organiza la API en controladores y servicios con validación de entradas. PostgreSQL gestiona relaciones, índices y transacciones. La sesión usa una cookie HTTP-only y las contraseñas iniciales se guardan con hash y sal.

El proyecto debe tener un líder y al menos un integrante. La asignación de una tarea es opcional y, cuando se indica, debe corresponder a un integrante del proyecto. La fecha límite debe ser igual o posterior a la fecha de creación en Bogotá. Una tarea completada se reabre como **En curso**. El avance refleja todas las tareas del proyecto, mientras que el listado respeta los permisos de cada cuenta.

Consulta el [contrato de la API y el modelo entidad-relación](back/API.md), el [script de creación de tablas](back/database/001-schema.sql) y los [datos iniciales de proyectos y tareas](back/database/seed-workspace.sql).

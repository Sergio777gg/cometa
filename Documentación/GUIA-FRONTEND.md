# CoMeta · Guía del frontend

CoMeta es una plataforma web para organizar proyectos, asignar tareas y consultar su avance. Esta versión corresponde a la primera entrega de Aplicaciones Web. React permite reutilizar componentes entre pantallas. React Router conserva rutas y filtros en la URL, y Vite actualiza el navegador al guardar cambios durante la sustentación.

## Ejecutar desde VS Code

Abre la carpeta `Proyecto final apliweb` en VS Code y selecciona **Terminal → Nueva terminal**. En PowerShell, ejecuta lo siguiente. Necesitas Node.js 22.12 o posterior con npm.

```powershell
cd front
npm.cmd ci
npm.cmd start
```

Abre [CoMeta](http://127.0.0.1:5173/). Ejecuta `npm.cmd ci` la primera vez y cuando cambie `package-lock.json`. Para preparar una compilación de producción, ejecuta `npm.cmd run build` desde `front`. La configuración de desarrollo usa el puerto 5173 en el equipo local y los perfiles de demostración se seleccionan en la interfaz.

Si VS Code ya estaba abierto cuando se instaló Node.js y la terminal no encuentra `npm.cmd`, ejecuta esta línea en esa terminal y vuelve a ejecutar `npm.cmd start`.

```powershell
$env:Path += ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
```

## Estructura del frontend

```text
front/
├── package.json          Comandos de npm y dependencias
└── src/
    ├── main.jsx          Punto de entrada
    ├── styles.css        Importa las hojas de estilo en orden
    ├── styles/           Paleta, componentes y reglas de pantalla
    └── app/
        ├── App.jsx       Rutas y estado de la aplicación
        ├── pages/        Resumen, proyectos y tareas
        ├── components/   Formularios, tablas y navegación
        ├── model/        Estados y prioridades
        ├── services/     Carga y guardado de datos
        ├── data/         Datos de ejemplo
        └── utils/        Fechas y validaciones
```

## Diagramas editables en VS Code

Abre este archivo y presiona **Ctrl+Mayús+V** para mostrar la vista previa. Puedes cambiar los bloques Mermaid y revisar el resultado en el editor. [Documentación de Markdown y Mermaid en VS Code](https://code.visualstudio.com/docs/languages/markdown#_mermaid-diagram-rendering).

### Arquitectura

```mermaid
flowchart LR
    Entrada["main.jsx y App.jsx"] --> Vistas["Páginas y componentes"]
    Vistas --> Reglas["Permisos y validaciones"]
    Entrada --> Servicio["workspace.js"]
    Servicio --> Inicio["demo.js"]
    Servicio --> Guardado["localStorage"]
```

### Relaciones de los datos

```mermaid
flowchart LR
    Usuario["Usuario"] -->|"leaderId o memberIds"| Proyecto["Proyecto"]
    Usuario -->|"assigneeId opcional"| Tarea["Tarea"]
    Proyecto -->|"projectId obligatorio"| Tarea
```

### Flujo para la demostración

```mermaid
flowchart LR
    Admin["Valentina crea el proyecto y asigna al líder"] --> Lider["Mateo crea la tarea y asigna a Laura"]
    Lider --> Equipo["Laura cambia el estado de su tarea"]
```

Para documentar una función JavaScript dentro del código puedes escribir un comentario JSDoc encima de su declaración. VS Code muestra esa explicación y la información de parámetros desde IntelliSense. [Documentación de JSDoc en VS Code](https://code.visualstudio.com/Docs/languages/javascript#_jsdoc-support).

## Qué puedes demostrar

- **Resumen.** Muestra los proyectos activos y las tareas sin completar, vencidas y completadas. Las tarjetas llevan a los listados correspondientes. El avance se calcula dividiendo las tareas completadas entre todas las tareas de cada proyecto.
- **Proyectos.** Permite crear y editar proyectos, designar su líder, consultar el avance y actualizar el equipo.
- **Tareas.** Permite crear y editar tareas, cambiar su estado desde el listado y combinar búsqueda con filtros de estado, prioridad, responsable y fecha límite. La administradora también puede filtrar el listado general por proyecto.
- **Validaciones.** Para crear un proyecto, escribe un nombre de al menos tres caracteres y selecciona un integrante. Para asignar una tarea, selecciona una persona del proyecto. La fecha límite debe ser igual o posterior a la fecha de creación. Para retirar a un integrante con tareas asignadas, reasígnalas primero o déjalas sin responsable.

## Datos de ejemplo

En una sesión privada nueva se cargan cuatro proyectos, doce tareas y cinco usuarios ficticios. El menú lateral incluye el selector **Perfil de demostración**.

| Perfil de prueba | Permisos simulados |
| --- | --- |
| Valentina Rojas, administradora | Consulta y administra todos los proyectos y tareas. Puede crear proyectos. |
| Mateo Ruiz, líder de proyecto | Administra los proyectos que lidera y sus tareas. |
| Laura Gómez, Andrés López y Sofía Pérez, integrantes | Consultan sus tareas asignadas y pueden cambiarles el estado. |

Los perfiles se seleccionan sin credenciales y las restricciones de la demostración se prueban en el navegador.

Las fechas de ejemplo son relativas al día en que abres la aplicación por primera vez en una sesión sin datos guardados. Los cambios se guardan en `localStorage` después de la primera edición. Para practicar desde cero o comprobar cambios en `demo.js`, abre la aplicación en una ventana privada nueva.

Cada proyecto tiene un `leaderId` obligatorio y un equipo identificado por `memberIds`. Al cargar proyectos guardados sin líder, se usa un líder que ya esté en el equipo o, si hace falta, el primer perfil de líder disponible. Cada tarea tiene un `projectId` y un `assigneeId` opcional. Se puede asignar a alguien del equipo y la fecha límite debe ser igual o posterior a la de creación. Vencida significa que pasó su fecha límite y sigue sin completar. El [checklist de entrega 1](ENTREGA-1.md) incluye el inventario de datos y el guion de prueba.

## Cambios en vivo

Mantén `npm.cmd start` en ejecución, abre el archivo que quieras editar y guarda el cambio. Vite actualiza la vista en el navegador.

| Si te piden cambiar… | Abre… |
| --- | --- |
| El color de los botones principales | `src/styles/base.css` y cambia `--accent` al inicio. |
| La barra lateral o el encabezado | `src/styles/layout.css`. |
| El banner o las tarjetas del resumen | `src/styles/dashboard.css`. |
| Los estilos según el ancho de la pantalla | `src/styles/responsive.css`. |
| El título del resumen | `src/app/pages/Dashboard.jsx` y edita `Resumen de trabajo`. |
| El texto de una prioridad o un estado | `src/app/model/options.js` y edita el texto a la derecha de la clave. |
| Qué proyectos puede gestionar un perfil | `src/app/model/permissions.js` y revisa `canManageProject`. |
| El mínimo de caracteres del nombre del proyecto | `src/app/utils/validation.js` y cambia el límite y el mensaje en `validateProject`. |
| Una persona o tarea de ejemplo | `src/app/data/demo.js` y abre una sesión sin datos guardados para verlo. |

Para ensayar, abre **Proyectos**, crea un proyecto con dos integrantes e intenta guardar una tarea con una fecha anterior a hoy. Corrige la fecha, asigna un responsable y marca la tarea como completada desde el listado. Verifica cómo se actualiza el avance. Busca un título que no exista para mostrar el estado sin resultados.

La lectura y el guardado de los datos pasan por `src/app/services/workspace.js`.

# CoMeta

CoMeta es una aplicación web académica para organizar proyectos, asignar tareas y consultar el avance del equipo. Esta primera entrega corresponde al **frontend funcional**. Usa perfiles y datos simulados, con guardado en el navegador.

## Requisitos y ejecución en VS Code

Necesitas **Node.js 22.12 o posterior**, npm y un navegador. Abre la carpeta del repositorio en VS Code y ejecuta estos comandos desde la raíz, en la terminal integrada de PowerShell.

```powershell
cd front
npm.cmd ci
npm.cmd start
```

Abre [CoMeta en el navegador](http://127.0.0.1:5173/). En Bash o macOS, usa `npm ci` y `npm start`. La aplicación funciona localmente con los datos incluidos, sin configuración adicional.

Desde `front/`, ejecuta `npm.cmd run build` para compilar y `npm.cmd run preview` para abrir una vista previa del compilado. Vite indica la dirección en la terminal.

## Perfiles de demostración

Elige un usuario en **Perfil de demostración**. Los perfiles son ficticios y se cambian desde el selector, sin contraseña.

| Perfil | Qué puedes demostrar |
| --- | --- |
| Valentina Rojas, administradora | Crea proyectos, designa un líder, gestiona proyectos y tareas y filtra el listado general por proyecto. |
| Mateo Ruiz, líder de proyecto | Gestiona los proyectos que lidera y crea, asigna o edita sus tareas. |
| Laura Gómez, Andrés López y Sofía Pérez, integrantes | Consultan los proyectos de su equipo y pueden cambiar el estado de sus propias tareas asignadas. |

## Qué cubre la primera entrega

| Criterio | Evidencia |
| --- | --- |
| Diseño, usabilidad y adaptabilidad · 20 % | Resumen, catálogo, detalle y listado de tareas. Navegación por teclado, menú móvil y tabla adaptable. |
| Componentes, estructura y calidad del código · 20 % | Aplicación React con rutas, componentes reutilizables y módulos para permisos, validaciones, datos, carga y guardado. CSS organizado por función. |
| Formularios, validaciones e interacción · 20 % | Creación y edición de proyectos y tareas, asignación, cambio de estado y búsqueda. Filtros por estado, prioridad, responsable y fecha límite, además del filtro por proyecto para la administradora. Estados de carga, vacío, confirmación y error. |
| Documentación y demostración · 20 % | Instrucciones de ejecución, datos simulados, supuestos y casos reproducibles en esta página y en la documentación. |
| Sustentación oral · 20 % | Guion de demostración, preguntas de repaso y ejercicios de cambios en vivo en la guía de estudio. |

### Recorrido breve

1. En una ventana privada nueva, entra como Valentina. Abre **Tareas vencidas** desde el resumen y filtra por Andrés López para pasar de dos resultados a uno.
2. Crea un proyecto con Mateo como líder y Laura y Andrés en el equipo. Intenta guardar primero con campos requeridos vacíos para mostrar los mensajes.
3. Cambia a Mateo, crea una tarea y asígnala a Laura. Cambia a Laura y marca la tarea como **Completada**. Recarga para comprobar que se conservó el cambio.
4. Prueba una búsqueda sin coincidencias. Abre [un proyecto inexistente](http://127.0.0.1:5173/proyectos/no-existe/) y, para demostrar acceso restringido, abre Biblioteca digital como Valentina y cambia luego a Laura.

### Datos y arquitectura

La muestra incluye cinco perfiles, cuatro proyectos y doce tareas. Las fechas iniciales son relativas al día en que se genera la muestra. El servicio simulado carga esos datos desde `front/src/app/data/demo.js` y conserva los cambios en `localStorage`, por navegador y origen. Una ventana privada nueva permite reproducir la muestra inicial.

El frontend usa **React**, **React Router**, **Vite** y CSS. El código fuente está en `front/src/`. Las carpetas `pages/` y `components/` organizan las vistas. Las reglas están en `model/` y `utils/`, y la carga y el guardado local en `services/`, todas bajo `front/src/app/`. Para esta entrega, los permisos se simulan en el cliente. La API REST, PostgreSQL y la autenticación de servidor corresponden a la entrega 2.

## Documentación

- [Checklist de entrega 1 y guion de sustentación](Documentaci%C3%B3n/ENTREGA-1.md)
- [Guía del frontend, perfiles y diagramas editables](Documentaci%C3%B3n/GUIA-FRONTEND.md)
- [Informe técnico de la entrega](Documentaci%C3%B3n/CoMeta%20-%20Informe%20formal%20de%20entrega%201.docx)
- [Guía de estudio e inventario de archivos](Documentaci%C3%B3n/CoMeta%20-%20Gu%C3%ADa%20de%20estudio.docx)

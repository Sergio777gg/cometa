# Entrega 1 · CoMeta

## Checklist de la rúbrica

| Criterio | Peso | Estado | Evidencia |
| --- | --- | --- | --- |
| Diseño, usabilidad y adaptabilidad | 20 % | Cumple | Navegación entre resumen, proyectos y tareas, menú móvil, formularios con etiquetas y estados identificados con texto e íconos. |
| Componentes, estructura y calidad | 20 % | Cumple | React con rutas, páginas, componentes, datos, servicios, modelos y utilidades. Tabla, selectores y mensajes reutilizados. CSS organizado por función. |
| Formularios, validaciones e interacción | 20 % | Cumple | Creación y edición, asignación, cambio de estado, filtros, campos inválidos, carga, confirmaciones, errores y resultados vacíos. |
| Documentación y demostración | 20 % | Preparado | Repositorio local, [instrucciones de ejecución](GUIA-FRONTEND.md), datos de prueba, supuestos y guion de esta página. |
| Sustentación oral | 20 % | Pendiente de presentar | El guion permite ensayar la navegación, los casos límite y un cambio de código en vivo. |

## Funciones de la plataforma

- [x] Resumen con proyectos activos, tareas pendientes, vencidas y completadas.
- [x] Listado de proyectos y vista de detalle con integrantes, avance y tareas.
- [x] Crear y editar proyectos y tareas. Asignar integrantes y actualizar el estado de una tarea.
- [x] Buscar tareas por título y combinar filtros por estado, prioridad, responsable y fecha límite.
- [x] Mostrar perfiles de administradora, líder e integrante con permisos simulados.
- [x] Validar nombres, títulos, pertenencia del responsable al equipo y fechas límite.
- [x] Mostrar carga, confirmación, ausencia de resultados y errores de carga o guardado.
- [x] Identificar el frontend con su configuración de React y Vite en `front/`.
- [x] Guardar las dependencias en `package-lock.json` y excluir instalaciones, compilados y archivos de entorno del repositorio.
- [ ] Confirmar el entorno del docente y presentar la sustentación en ese entorno.

La rúbrica evalúa la API REST, PostgreSQL, la autenticación y las validaciones de servidor en la entrega 2. Para esta entrega se verifican los datos simulados, los permisos de demostración y los errores en la interfaz.

## Datos simulados

| Proyecto | Estado | Tareas iniciales |
| --- | --- | --- |
| Portal estudiantil | Activo | 5 |
| Jornada de innovación | Activo | 4 |
| Biblioteca digital | Activo | 3 |
| Guía de bienvenida | En pausa | 0 |

Los cinco perfiles ficticios están identificados en la [guía del frontend](GUIA-FRONTEND.md). El conjunto inicial incluye tareas pendientes, en curso y completadas, las tres prioridades y dos tareas sin completar con fecha vencida. Las fechas se calculan al iniciar una sesión sin datos guardados. Los cambios se guardan en el navegador, los perfiles se eligen sin contraseña y un responsable puede quedar sin asignar. Los indicadores y porcentajes se calculan con las tareas visibles para el perfil seleccionado.

## Guion de sustentación

Abre una ventana privada, entra a `http://127.0.0.1:5173/` y empieza con Valentina Rojas.

1. **Navegación.** Abre **Tareas vencidas** desde el resumen. Confirma que aparecen dos tareas. Filtra por Andrés López para ver una y escribe un título inexistente para mostrar **Sin resultados**. Limpia los filtros.
2. **Proyecto nuevo.** Intenta guardar sin nombre, líder ni integrantes para mostrar los mensajes. Designa a Mateo como líder y agrega a Valentina y Mateo al equipo para asignarles tareas en los pasos siguientes. Comprueba que el avance inicial es 0 %.
3. **Tarea nueva.** Desde el proyecto, crea una tarea. Comprueba que el selector ofrece a Valentina y Mateo. Prueba una fecha límite anterior a hoy, corrígela y guarda la tarea asignada a Mateo. Marca la tarea como completada desde la tabla y muestra cómo el avance pasa a 100 %. Recarga para comprobar el guardado local.
4. **Conflicto de negocio.** Edita el proyecto e intenta retirar a Mateo mientras tenga la tarea asignada. Lee el mensaje de validación. Reasigna la tarea a Valentina, vuelve a editar y retira a Mateo.
5. **Permisos.** Abre **Biblioteca digital** como Valentina y pulsa **Editar** junto a una tarea. Cambia a Mateo y repite la prueba para mostrar que el líder puede editar las tareas de ese proyecto. Cambia a Laura para mostrar **Acceso restringido**. En **Tareas**, confirma que Laura ve sus tareas asignadas y cambia el estado de una.
6. **Recurso inexistente.** Abre `http://127.0.0.1:5173/proyectos/no-existe`. Usa **Volver a proyectos** para continuar.
7. **Cambio en vivo.** En `src/app/utils/validation.js`, cambia de 3 a 5 el mínimo del nombre de un proyecto y actualiza el mensaje. Guarda y prueba nombres de 3 y 5 caracteres para explicar cuándo se activa la validación.

### Ensayar un error de carga

Hazlo en una ventana privada separada, con datos desechables. Desde la consola del navegador, escribe un valor inválido y recarga.

```js
localStorage.setItem('rumbo-workspace-v1', '{');
location.reload();
```

Cuando aparezca **No pudimos cargar el espacio**, elimina esa entrada de prueba en la consola y pulsa **Reintentar**.

```js
localStorage.removeItem('rumbo-workspace-v1');
```

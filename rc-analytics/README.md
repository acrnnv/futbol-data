# RC Analytics — Estación de análisis táctico de video

Aplicación web local (sin servidor, sin subir videos) para todo el ciclo del analista: codificar video, estudiar equipos y jugadores, redactar los 4 módulos de informe, verificar predicciones y exportar a Word/PDF con identidad RC.

## Puesta en marcha

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + build de producción
npm run lint
```

## Qué incluye

- **Panel**: KPIs (acciones codificadas, informes, acierto predictivo, minutos por informe), volumen por momento, balance de resultado, subprincipios más registrados y mapa de calor por zona.
- **Partidos y video**: reproductor con archivo local, desfase de video, timeline de acciones, clips (Q/W) y atajos (Espacio, J/L, flechas, Enter, 1-9 configurables).
- **Codificación**: momento → principio → subprincipio, lado propio/rival, zona origen/destino sobre cuadrícula de 15 zonas, resultado, relevancia 1-5, jugador, etiquetas, notas y destacados.
- **Equipos y jugadores**: plantillas, sistema base, entrenador, categoría.
- **Taxonomía**: 6 momentos (OO, TO, OD, TD, ABPO, ABPD) con definición, observables, escala y tensiones metodológicas explicitadas como variables observables, no resueltas por el sistema.
- **Informes**: Rival, Equipo propio, Individual y Entrenamientos, con borradores automáticos generados desde lo codificado (patrones, zonas, fortalezas, debilidades, transiciones, ABP, individual) y predicciones verificables que alimentan el % de acierto.
- **Exportación**: Word (`docx`) con identidad RC, PDF por vista imprimible, respaldo JSON, CSV de eventos y XML de instancias (import/export).

## Datos

Todo se guarda en IndexedDB del navegador (Dexie). Los videos nunca salen del disco: se leen con `URL.createObjectURL`. Usa **Ajustes → Exportar respaldo JSON** para versionar o mover tu trabajo.

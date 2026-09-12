import type { ReportType } from '../db/db';

export interface Section {
  key: string;
  title: string;
  help: string;
  /** Sugerencia autogenerada a partir de los eventos codificados. */
  auto?: 'patrones' | 'zonas' | 'fortalezas' | 'debilidades' | 'abp' | 'individual' | 'transiciones';
}

export interface ModuleTemplate {
  type: ReportType;
  name: string;
  purpose: string;
  sections: Section[];
}

export const MODULES: ModuleTemplate[] = [
  {
    type: 'rival',
    name: 'Módulo 1 · Análisis de rival',
    purpose:
      'Anticipar el comportamiento del rival y traducirlo en un plan de partido explotable, con predicciones verificables después del encuentro.',
    sections: [
      { key: 'contexto', title: 'Contexto del scouting', help: 'Partidos observados, competición, condiciones, qué NO se pudo observar.' },
      { key: 'identidad', title: 'Identidad y estructura', help: 'Sistema base, variantes, jugadores de referencia, idea reconocible.' },
      { key: 'oo', title: 'Organización ofensiva', help: 'Salida, progresión y finalización: cómo construye y por dónde hace daño.', auto: 'patrones' },
      { key: 'od', title: 'Organización defensiva', help: 'Altura de bloque, referencias de marca, gatillos de presión.', auto: 'patrones' },
      { key: 'transiciones', title: 'Transiciones', help: 'Respuesta tras pérdida y tras recuperación.', auto: 'transiciones' },
      { key: 'abp', title: 'Balón parado', help: 'Córners y faltas a favor y en contra: servicios, sistemas y rematadores.', auto: 'abp' },
      { key: 'zonas', title: 'Mapa de zonas', help: 'Por dónde circula y dónde sufre, apoyado en la cuadrícula de 15 zonas.', auto: 'zonas' },
      { key: 'fortalezas', title: 'Fortalezas', help: 'Lo que hace bien de forma repetida, no anecdótica.', auto: 'fortalezas' },
      { key: 'debilidades', title: 'Debilidades explotables', help: 'Patrones negativos recurrentes y cómo atacarlos.', auto: 'debilidades' },
      { key: 'plan', title: 'Plan de explotación', help: 'Consignas concretas por momento de juego. Máximo 5, accionables.' },
      { key: 'claves', title: 'Claves para el plantel', help: '3 mensajes en lenguaje de jugador, no de analista.' },
    ],
  },
  {
    type: 'propio',
    name: 'Módulo 2 · Análisis de equipo propio',
    purpose:
      'Medir la fidelidad entre el modelo de juego entrenado y lo ejecutado en competición, y cerrar el ciclo predicción → resultado contra el informe de rival.',
    sections: [
      { key: 'contexto', title: 'Contexto del partido', help: 'Rival, condiciones, alineación, cambios y marcador en cada tramo.' },
      { key: 'fidelidad', title: 'Fidelidad táctica al modelo', help: 'Qué principios se ejecutaron y cuáles se cayeron bajo presión.', auto: 'patrones' },
      { key: 'oo', title: 'Con balón', help: 'Construcción, progresión y finalización propias.', auto: 'patrones' },
      { key: 'od', title: 'Sin balón', help: 'Bloque, presión y recuperaciones.', auto: 'patrones' },
      { key: 'transiciones', title: 'Transiciones', help: 'Calidad de la respuesta en los 5 segundos posteriores.', auto: 'transiciones' },
      { key: 'validacion', title: 'Validación del informe de rival', help: 'Qué predicciones se confirmaron y cuáles no. Se calcula la tasa de acierto.' },
      { key: 'correcciones', title: 'Correcciones para el entrenamiento', help: 'Del hallazgo al ejercicio: qué se lleva a la sesión.' },
      { key: 'clips', title: 'Clips seleccionados para el plantel', help: 'Lista corta de clips marcados como favoritos y para qué sirve cada uno.' },
    ],
  },
  {
    type: 'individual',
    name: 'Módulo 3 · Análisis individual',
    purpose: 'Evaluar a un jugador dentro del modelo colectivo, no de forma aislada, y generar una ruta de mejora medible.',
    sections: [
      { key: 'contexto', title: 'Contexto del jugador', help: 'Posición, minutos, rol dentro del modelo, momento de la temporada.' },
      { key: 'perfil', title: 'Perfil táctico', help: 'Qué resuelve bien dentro de cada momento de juego.', auto: 'individual' },
      { key: 'conbalon', title: 'Con balón', help: 'Recepción, orientación, pase, conducción, decisión.' },
      { key: 'sinbalon', title: 'Sin balón', help: 'Posicionamiento, coberturas, duelos, presión.' },
      { key: 'fortalezas', title: 'Fortalezas diferenciales', help: 'Lo que lo hace elegible frente a otro jugador del mismo puesto.' },
      { key: 'mejoras', title: 'Áreas de mejora priorizadas', help: 'Máximo 3, con la tarea concreta que las entrena.' },
      { key: 'ruta', title: 'Ruta de desarrollo (próximas 6 semanas)', help: 'Objetivo, indicador observable y fecha de revisión.' },
    ],
  },
  {
    type: 'entrenamiento',
    name: 'Módulo 4 · Análisis de entrenamientos',
    purpose: 'Conectar lo entrenado con lo competido: comprobar que el ejercicio produce el comportamiento que se busca en el partido.',
    sections: [
      { key: 'contexto', title: 'Contexto de la sesión', help: 'Microciclo, día, carga, objetivo declarado.' },
      { key: 'objetivo', title: 'Subprincipio objetivo', help: 'Qué subprincipio de la taxonomía se está entrenando.' },
      { key: 'ejercicios', title: 'Ejercicios y condicionantes', help: 'Espacio, nº de jugadores, reglas provocadoras, series.' },
      { key: 'observado', title: 'Comportamiento observado', help: 'Qué apareció realmente, con evidencia en video.', auto: 'patrones' },
      { key: 'transferencia', title: 'Transferencia al partido', help: '¿Apareció en competición? Enlace a los eventos del partido.' },
      { key: 'ajustes', title: 'Ajustes para la próxima sesión', help: 'Cambio concreto en el diseño del ejercicio.' },
    ],
  },
];

export const moduleFor = (type: ReportType) => MODULES.find((m) => m.type === type)!;

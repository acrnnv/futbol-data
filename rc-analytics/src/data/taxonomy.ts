export type Scale = 'equipo' | 'sector' | 'grupo' | 'individual';

export interface Subprinciple {
  id: string;
  name: string;
  definition: string;
  /** Qué observar concretamente en el video para codificar esto. */
  observables: string[];
  scale: Scale;
  /** Escuela o autor con el que se asocia con más fuerza, cuando aplica. */
  school?: string;
  /** Tensión metodológica: campo a registrar, no a resolver por defecto. */
  tension?: string;
}

export interface Principle {
  id: string;
  name: string;
  definition: string;
  subprinciples: Subprinciple[];
}

export interface Moment {
  id: string;
  name: string;
  short: string;
  color: string;
  definition: string;
  principles: Principle[];
}

export const MOMENTS: Moment[] = [
  {
    id: 'OO',
    short: 'OO',
    name: 'Organización ofensiva',
    color: '#1F6FB2',
    definition:
      'El equipo tiene el balón y el rival está organizado defensivamente. Se busca progresar y finalizar sin perder el control ni la estructura.',
    principles: [
      {
        id: 'OO-1',
        name: 'Inicio / primera fase de construcción',
        definition: 'Cómo el equipo saca el balón desde zona propia contra la primera línea de presión rival.',
        subprinciples: [
          {
            id: 'OO-1-1',
            name: 'Salida con superioridad numérica',
            definition: 'Generar un +1 sobre la primera línea de presión (salteo de central, bajada de pivote, portero como jugador de campo).',
            observables: ['Nº de jugadores en primera línea vs presionadores', 'Rol del portero con balón', 'Movimiento del pivote (bajada, rotación)'],
            scale: 'sector',
          },
          {
            id: 'OO-1-2',
            name: 'Salida directa / saltando líneas',
            definition: 'Renuncia consciente a la construcción corta para atacar el espacio o disputar la segunda jugada.',
            observables: ['Destino del balón largo (banda, punta, espacio)', 'Estructura para la segunda jugada', 'Distancia entre líneas al momento del envío'],
            scale: 'equipo',
            tension: 'Verticalidad vs control: registrar la elección, no juzgarla de entrada.',
          },
          {
            id: 'OO-1-3',
            name: 'Ruptura de la primera línea por conducción',
            definition: 'El central o el lateral rompe la línea de presión conduciendo para provocar el salto de un rival.',
            observables: ['Quién conduce y hasta dónde', 'Reacción del rival al salto', 'Pase liberado tras la ruptura'],
            scale: 'individual',
          },
          {
            id: 'OO-1-4',
            name: 'Amplitud y profundidad en salida',
            definition: 'Ocupación de anchura máxima y referencia profunda para estirar el bloque rival.',
            observables: ['Posición de laterales/carrileros', 'Referencia que fija a los centrales rivales', 'Distancia entre líneas propias'],
            scale: 'equipo',
          },
        ],
      },
      {
        id: 'OO-2',
        name: 'Progresión / creación',
        definition: 'Avance hacia zonas de creación superando la línea media rival.',
        subprinciples: [
          {
            id: 'OO-2-1',
            name: 'Juego entre líneas',
            definition: 'Recepción de un jugador en el espacio entre la línea media y la defensa rival.',
            observables: ['Quién recibe entre líneas y con qué orientación', 'Pase filtrado o conducción previa', 'Acción inmediata tras la recepción'],
            scale: 'grupo',
          },
          {
            id: 'OO-2-2',
            name: 'Circulación para fijar y cambiar',
            definition: 'Atraer al bloque rival a un lado para atacar el lado débil.',
            observables: ['Nº de pases antes del cambio', 'Velocidad del cambio de orientación', 'Situación del lado débil al recibir'],
            scale: 'equipo',
            school: 'Guardiola / juego de posición',
          },
          {
            id: 'OO-2-3',
            name: 'Tercer hombre',
            definition: 'Progresión mediante apoyo-descarga con un receptor que llega libre desde atrás o desde el costado.',
            observables: ['Secuencia pase-apoyo-descarga', 'Tiempo del movimiento del tercer hombre', 'Espacio ganado tras la acción'],
            scale: 'grupo',
          },
          {
            id: 'OO-2-4',
            name: 'Progresión por conducción / regate',
            definition: 'Avance individual que elimina rivales y genera superioridad.',
            observables: ['Zona donde se produce', 'Rivales eliminados', 'Decisión posterior (pase, tiro, falta recibida)'],
            scale: 'individual',
          },
        ],
      },
      {
        id: 'OO-3',
        name: 'Finalización',
        definition: 'Generación y conversión de situaciones de gol en el último tercio.',
        subprinciples: [
          {
            id: 'OO-3-1',
            name: 'Ataque de banda y centro',
            definition: 'Progresión por fuera para servir el área con estructura de remate.',
            observables: ['Tipo de centro (raso, tenso, atrás)', 'Nº y timing de los rematadores', 'Ocupación de primer palo / punto de penal / segundo palo / rechace'],
            scale: 'sector',
          },
          {
            id: 'OO-3-2',
            name: 'Ataque interior / pared en zona de remate',
            definition: 'Entrada por dentro combinando en espacios cortos.',
            observables: ['Última acción antes del remate', 'Ruptura que desordena a la defensa', 'Distancia y ángulo del remate'],
            scale: 'grupo',
          },
          {
            id: 'OO-3-3',
            name: 'Llegada desde segunda línea',
            definition: 'Aparición de mediocampistas al borde del área para rematar rechaces y descargas.',
            observables: ['Quién llega y desde dónde', 'Rechaces capturados', 'Cobertura del contraataque en esa acción'],
            scale: 'grupo',
          },
        ],
      },
      {
        id: 'OO-4',
        name: 'Ocupación racional del espacio',
        definition: 'Distribución de jugadores que sostiene el ataque y prepara la pérdida.',
        subprinciples: [
          {
            id: 'OO-4-1',
            name: 'Estructura de ataque y resto defensivo',
            definition: 'Relación entre jugadores comprometidos en ataque y jugadores que sostienen el equilibrio.',
            observables: ['Nº de jugadores por detrás del balón', 'Distancia del resto defensivo al balón', 'Coberturas preparadas'],
            scale: 'equipo',
          },
          {
            id: 'OO-4-2',
            name: 'Escalonamiento y apoyos',
            definition: 'Líneas de pase en distintas alturas alrededor del portador.',
            observables: ['Nº de apoyos disponibles', 'Apoyos en distinta altura y carril', 'Jugadores alineados/tapados'],
            scale: 'grupo',
          },
        ],
      },
    ],
  },
  {
    id: 'TO',
    short: 'TO',
    name: 'Transición ofensiva (tras recuperación)',
    color: '#1F7A4D',
    definition: 'Los segundos inmediatos tras recuperar el balón, con el rival aún desorganizado.',
    principles: [
      {
        id: 'TO-1',
        name: 'Decisión inmediata tras recuperar',
        definition: 'Qué hace el equipo en los primeros 3-5 segundos tras la recuperación.',
        subprinciples: [
          {
            id: 'TO-1-1',
            name: 'Ataque rápido vertical',
            definition: 'Buscar la portería en el menor número de pases aprovechando el desorden.',
            observables: ['Primer pase tras la recuperación', 'Nº de pases hasta el remate', 'Jugadores que superan la línea del balón'],
            scale: 'equipo',
            tension: 'Verticalidad vs control: el mismo equipo puede alternar según zona de recuperación y marcador.',
          },
          {
            id: 'TO-1-2',
            name: 'Pausa y consolidación',
            definition: 'Asegurar la posesión y pasar a organización ofensiva.',
            observables: ['Pase de seguridad', 'Tiempo hasta recuperar estructura', 'Zona de recuperación'],
            scale: 'equipo',
          },
        ],
      },
      {
        id: 'TO-2',
        name: 'Rutas de contraataque',
        definition: 'Caminos preferentes de ataque rápido.',
        subprinciples: [
          {
            id: 'TO-2-1',
            name: 'Contra por banda con carril libre',
            definition: 'Explotación del espacio dejado por el lateral rival adelantado.',
            observables: ['Banda utilizada', 'Jugador que ataca el espacio', 'Tiempo hasta el centro/remate'],
            scale: 'sector',
          },
          {
            id: 'TO-2-2',
            name: 'Contra interior con conducción',
            definition: 'Conducción central rápida con acompañamientos laterales.',
            observables: ['Conductor y metros recorridos', 'Nº de acompañantes', 'Decisión final'],
            scale: 'grupo',
          },
        ],
      },
    ],
  },
  {
    id: 'OD',
    short: 'OD',
    name: 'Organización defensiva',
    color: '#B3261E',
    definition: 'El rival tiene el balón y el equipo está organizado para impedir la progresión y recuperar.',
    principles: [
      {
        id: 'OD-1',
        name: 'Altura y tipo de bloque',
        definition: 'Dónde espera el equipo y con qué intención.',
        subprinciples: [
          {
            id: 'OD-1-1',
            name: 'Presión alta tras señal de activación',
            definition: 'Activación colectiva por un gatillo (pase hacia atrás, control orientado malo, banda).',
            observables: ['Gatillo que activa la presión', 'Nº de jugadores que saltan', 'Distancia entre primera y última línea'],
            scale: 'equipo',
            school: 'Escuela alemana de presión (Klopp y herederos)',
            tension: 'Ante fallo de la primera ola: ¿repliega a bloque medio o insiste? Registrar la respuesta real.',
          },
          {
            id: 'OD-1-2',
            name: 'Bloque medio con orientación al interior',
            definition: 'Espera en zona media cerrando el carril central y ofreciendo la banda.',
            observables: ['Altura de la línea defensiva', 'Carril que se ofrece', 'Momento del salto'],
            scale: 'equipo',
          },
          {
            id: 'OD-1-3',
            name: 'Bloque bajo y protección del área',
            definition: 'Repliegue con prioridad en proteger el espacio propio.',
            observables: ['Nº de jugadores por detrás del balón', 'Amplitud de la línea', 'Tratamiento de los rechaces'],
            scale: 'equipo',
          },
        ],
      },
      {
        id: 'OD-2',
        name: 'Referencias de marca',
        definition: 'Cómo se reparte la responsabilidad defensiva.',
        subprinciples: [
          {
            id: 'OD-2-1',
            name: 'Marcaje al hombre en todo el campo',
            definition: 'Cada defensor sigue a un rival asignado incluso fuera de su zona.',
            observables: ['Seguimientos fuera de zona', 'Duelos individuales repetidos', 'Espacios que deja el seguimiento'],
            scale: 'equipo',
            school: 'Bielsa',
            tension: 'Hombre vs zona: no asumir un sistema mixto; codificar lo que realmente ocurre por zona del campo.',
          },
          {
            id: 'OD-2-2',
            name: 'Defensa zonal con coberturas',
            definition: 'Responsabilidad por espacio, con basculación y ayudas.',
            observables: ['Basculación de la línea', 'Coberturas y permutas', 'Distancias entre líneas'],
            scale: 'equipo',
          },
          {
            id: 'OD-2-3',
            name: 'Mixto por zona del campo',
            definition: 'Referencia al hombre en zonas concretas (p. ej. pivote) y zonal en el resto.',
            observables: ['Zona donde cambia la referencia', 'Jugador con marca fija', 'Traspaso de marcas'],
            scale: 'sector',
          },
        ],
      },
      {
        id: 'OD-3',
        name: 'Comportamientos de recuperación',
        definition: 'Acciones concretas con las que el equipo recupera.',
        subprinciples: [
          {
            id: 'OD-3-1',
            name: 'Recuperación por presión sobre el portador',
            definition: 'El balón se recupera por acoso directo.',
            observables: ['Zona de recuperación', 'Nº de presionadores', 'Tiempo desde la activación'],
            scale: 'grupo',
          },
          {
            id: 'OD-3-2',
            name: 'Recuperación por intercepción',
            definition: 'Lectura del pase rival por parte de la línea.',
            observables: ['Carril del pase interceptado', 'Jugador que lee', 'Acción inmediata posterior'],
            scale: 'individual',
          },
          {
            id: 'OD-3-3',
            name: 'Recuperación por duelo defensivo',
            definition: 'Entrada, anticipación o duelo aéreo ganado.',
            observables: ['Tipo de duelo', 'Zona', 'Resultado del rechace'],
            scale: 'individual',
          },
        ],
      },
    ],
  },
  {
    id: 'TD',
    short: 'TD',
    name: 'Transición defensiva (tras pérdida)',
    color: '#C05621',
    definition: 'Los segundos inmediatos tras perder el balón, con el equipo aún desorganizado en ataque.',
    principles: [
      {
        id: 'TD-1',
        name: 'Respuesta inmediata a la pérdida',
        definition: 'Qué hace el equipo en los primeros segundos tras perder.',
        subprinciples: [
          {
            id: 'TD-1-1',
            name: 'Presión inmediata sobre el recuperador',
            definition: 'Acoso instantáneo para recuperar antes de que el rival se organice.',
            observables: ['Nº de jugadores que presionan', 'Tiempo hasta el primer contacto', 'Recuperaciones logradas en <6 s'],
            scale: 'grupo',
            school: 'Escuela alemana de presión',
          },
          {
            id: 'TD-1-2',
            name: 'Repliegue y reorganización',
            definition: 'Retroceso ordenado para recuperar la estructura defensiva.',
            observables: ['Velocidad de repliegue', 'Zona donde se recompone el bloque', 'Jugadores que no repliegan'],
            scale: 'equipo',
          },
          {
            id: 'TD-1-3',
            name: 'Falta táctica',
            definition: 'Interrupción intencionada para frenar la transición rival.',
            observables: ['Zona de la falta', 'Jugador que la comete', 'Riesgo disciplinario asumido'],
            scale: 'individual',
          },
        ],
      },
      {
        id: 'TD-2',
        name: 'Vulnerabilidades en la pérdida',
        definition: 'Dónde y cómo sufre el equipo al perder el balón.',
        subprinciples: [
          {
            id: 'TD-2-1',
            name: 'Espalda de laterales adelantados',
            definition: 'Espacio recurrente que el rival ataca tras la recuperación.',
            observables: ['Lado más atacado', 'Quién cubre ese espacio', 'Remates concedidos desde esa ruta'],
            scale: 'sector',
          },
          {
            id: 'TD-2-2',
            name: 'Pérdidas en zona de construcción',
            definition: 'Errores en salida que generan ocasión inmediata en contra.',
            observables: ['Zona de la pérdida', 'Tipo de error (pase, control, decisión)', 'Consecuencia'],
            scale: 'equipo',
          },
        ],
      },
    ],
  },
  {
    id: 'ABPO',
    short: 'ABP+',
    name: 'Balón parado ofensivo',
    color: '#7A4DBD',
    definition: 'Acciones a balón parado a favor: córners, faltas, saques largos y penales.',
    principles: [
      {
        id: 'ABPO-1',
        name: 'Córner ofensivo',
        definition: 'Estructura, servicio y ocupación en córner a favor.',
        subprinciples: [
          {
            id: 'ABPO-1-1',
            name: 'Servicio y trayectoria',
            definition: 'Tipo de envío y zona a la que se dirige.',
            observables: ['Pierna del lanzador y comba', 'Zona de caída', 'Variantes en corto'],
            scale: 'grupo',
          },
          {
            id: 'ABPO-1-2',
            name: 'Bloqueos y movimientos de ruptura',
            definition: 'Cómo se libera al rematador frente a la marca rival.',
            observables: ['Bloqueos sobre marcadores', 'Movimientos cruzados', 'Rematador liberado'],
            scale: 'grupo',
          },
          {
            id: 'ABPO-1-3',
            name: 'Ocupación de rechace y resto defensivo',
            definition: 'Segunda jugada y protección del contraataque.',
            observables: ['Jugadores al borde del área', 'Nº de jugadores atrás', 'Contras concedidas'],
            scale: 'equipo',
          },
        ],
      },
      {
        id: 'ABPO-2',
        name: 'Falta lateral y frontal',
        definition: 'Faltas en zonas de servicio y de remate directo.',
        subprinciples: [
          {
            id: 'ABPO-2-1',
            name: 'Falta lateral al área',
            definition: 'Servicio y estructura de remate desde costado.',
            observables: ['Zona de servicio', 'Bloque estático o en movimiento', 'Remates generados'],
            scale: 'grupo',
          },
          {
            id: 'ABPO-2-2',
            name: 'Tiro directo',
            definition: 'Distancia y ejecutores habituales.',
            observables: ['Distancia y ángulo', 'Ejecutor y perfil', 'Resultado del tiro'],
            scale: 'individual',
          },
        ],
      },
    ],
  },
  {
    id: 'ABPD',
    short: 'ABP−',
    name: 'Balón parado defensivo',
    color: '#4A5568',
    definition: 'Acciones a balón parado en contra.',
    principles: [
      {
        id: 'ABPD-1',
        name: 'Córner defensivo',
        definition: 'Sistema de defensa en córner en contra.',
        subprinciples: [
          {
            id: 'ABPD-1-1',
            name: 'Sistema (zonal, mixto, al hombre)',
            definition: 'Reparto de responsabilidades en el área.',
            observables: ['Jugadores en zona vs al hombre', 'Ocupación de palos', 'Zona más vulnerable'],
            scale: 'equipo',
          },
          {
            id: 'ABPD-1-2',
            name: 'Salida y segunda jugada',
            definition: 'Despeje, línea de rechace y contra.',
            observables: ['Zona de los rechaces', 'Jugadores adelantados para la contra', 'Segundos remates concedidos'],
            scale: 'equipo',
          },
        ],
      },
    ],
  },
];

export const ALL_SUBPRINCIPLES = MOMENTS.flatMap((m) =>
  m.principles.flatMap((p) =>
    p.subprinciples.map((s) => ({ ...s, principleId: p.id, principleName: p.name, momentId: m.id, momentName: m.name, color: m.color })),
  ),
);

export type FlatSubprinciple = (typeof ALL_SUBPRINCIPLES)[number];

export const subprincipleById = (id: string | undefined) => ALL_SUBPRINCIPLES.find((s) => s.id === id);
export const momentById = (id: string | undefined) => MOMENTS.find((m) => m.id === id);

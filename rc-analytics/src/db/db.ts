import Dexie, { type EntityTable } from 'dexie';

export type Side = 'propio' | 'rival';
export type Outcome = 'positivo' | 'neutro' | 'negativo';
export type ReportType = 'rival' | 'propio' | 'individual' | 'entrenamiento';

export interface Team {
  id: string;
  name: string;
  category: string;
  baseFormation: string;
  isOwn: boolean;
  coach?: string;
  notes?: string;
  createdAt: number;
}

export interface Player {
  id: string;
  teamId: string;
  name: string;
  number?: number;
  position?: string;
  foot?: 'diestro' | 'zurdo' | 'ambidiestro';
  notes?: string;
}

export interface Match {
  id: string;
  date: string;
  competition: string;
  ownTeamId?: string;
  rivalTeamId?: string;
  venue: 'casa' | 'fuera' | 'neutral';
  goalsFor?: number;
  goalsAgainst?: number;
  /** Nombre del archivo de video local asociado (solo referencia). */
  videoName?: string;
  /** Desfase en segundos entre el inicio del video y el pitido inicial. */
  videoOffset: number;
  formationOwn?: string;
  formationRival?: string;
  notes?: string;
  createdAt: number;
}

export interface TagEvent {
  id: string;
  matchId: string;
  /** Segundo del video en el que ocurre la acción. */
  t: number;
  /** Fin del clip, para exportar recortes. */
  tEnd?: number;
  momentId: string;
  principleId: string;
  subprincipleId: string;
  side: Side;
  zoneFrom?: string;
  zoneTo?: string;
  playerId?: string;
  outcome: Outcome;
  rating: number;
  label?: string;
  notes?: string;
  tags: string[];
  favorite: boolean;
  createdAt: number;
}

export interface PredictionItem {
  id: string;
  text: string;
  /** null = aún sin verificar */
  confirmed: boolean | null;
  evidence?: string;
}

export interface Report {
  id: string;
  type: ReportType;
  title: string;
  teamId?: string;
  playerId?: string;
  matchIds: string[];
  analyst: string;
  context?: string;
  status: 'borrador' | 'revisado' | 'entregado';
  /** Campos de texto del módulo, por clave de sección. */
  sections: Record<string, string>;
  predictions: PredictionItem[];
  /** Minutos invertidos en producir el informe (KPI de eficiencia). */
  minutesSpent?: number;
  createdAt: number;
  updatedAt: number;
}

export interface Settings {
  id: 'app';
  clubName: string;
  analyst: string;
  ownTeamId?: string;
  /** Subprincipios asignados a las teclas 1-9 del codificador. */
  hotkeys: (string | undefined)[];
}

export const db = new Dexie('rc-analytics') as Dexie & {
  teams: EntityTable<Team, 'id'>;
  players: EntityTable<Player, 'id'>;
  matches: EntityTable<Match, 'id'>;
  events: EntityTable<TagEvent, 'id'>;
  reports: EntityTable<Report, 'id'>;
  settings: EntityTable<Settings, 'id'>;
};

db.version(1).stores({
  teams: 'id, name, isOwn, category',
  players: 'id, teamId, name',
  matches: 'id, date, rivalTeamId, ownTeamId',
  events: 'id, matchId, subprincipleId, momentId, side, t, outcome, playerId',
  reports: 'id, type, teamId, playerId, updatedAt',
  settings: 'id',
});

export const uid = () => crypto.randomUUID();

export async function getSettings(): Promise<Settings> {
  const existing = await db.settings.get('app');
  if (existing) return existing;
  const fresh: Settings = {
    id: 'app',
    clubName: 'RC',
    analyst: '',
    hotkeys: Array.from({ length: 9 }, () => undefined),
  };
  await db.settings.put(fresh);
  return fresh;
}

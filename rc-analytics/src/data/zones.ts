export interface Zone {
  id: string;
  label: string;
  /** 1 = propio inicio ... 5 = finalización rival */
  corridorX: number;
  /** 1 = banda izquierda, 2 = centro, 3 = banda derecha */
  laneY: number;
  description: string;
}

const X_LABELS = ['Inicio propio', 'Zona propia', 'Zona media', 'Zona rival', 'Finalización'];
const Y_LABELS = ['Banda izquierda', 'Carril central', 'Banda derecha'];

export const ZONES: Zone[] = Array.from({ length: 15 }, (_, i) => {
  const laneY = Math.floor(i / 5) + 1;
  const corridorX = (i % 5) + 1;
  return {
    id: `Z${i + 1}`,
    label: `Z${i + 1}`,
    corridorX,
    laneY,
    description: `${X_LABELS[corridorX - 1]} · ${Y_LABELS[laneY - 1]}`,
  };
});

export const zoneById = (id: string | undefined) => ZONES.find((z) => z.id === id);

export const ZONE_GROUPS = {
  salida: ['Z1', 'Z2', 'Z6', 'Z7', 'Z11', 'Z12'],
  creacion: ['Z3', 'Z8', 'Z13'],
  finalizacion: ['Z4', 'Z5', 'Z9', 'Z10', 'Z14', 'Z15'],
  bandas: ZONES.filter((z) => z.laneY !== 2).map((z) => z.id),
  centro: ZONES.filter((z) => z.laneY === 2).map((z) => z.id),
};

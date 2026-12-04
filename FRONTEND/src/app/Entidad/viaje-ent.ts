import { AutomovilEnt } from './automovil-ent';
import { ItinerarioEnt } from './itinerario-ent';

export class ViajeEnt {
  id: number = 0;
  fecha: string = '';
  horaSalida: string = '';
  precio: number = 0;
  estado: string = 'activo';
  lugarSalida: string = '';
  automovil?: AutomovilEnt | null;
  itinerarios: ItinerarioEnt[] = [];
}

export interface ViajeResumen {
  id: number;
  placa: string;
}

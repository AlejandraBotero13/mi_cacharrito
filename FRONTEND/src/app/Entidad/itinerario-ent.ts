export class ItinerarioEnt {
  id: number = 0;
  ordenVisita: number = 0;
  destino: { id: number; nombre: string; descripcion: string } = { id: 0, nombre: '', descripcion: '' };
  viaje: { id: number; fecha: string; lugarSalida: string } = { id: 0, fecha: '', lugarSalida: '' };
  horaEstimada?: string;
}


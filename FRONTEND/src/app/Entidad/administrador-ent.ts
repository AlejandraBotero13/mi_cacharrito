export class AdministradorEnt {
  id?: number;
  nombre: string = '';
  usuario: string = '';
  contrasena: string = '';
}

export class ReservaEnt {
  id?: number;
  numeroAsiento: number = 0;
  fechaReserva: Date = new Date();
  estado: string = 'pendiente';
  totalPagar: number = 0;
  usuario?: { cc: string; nombre: string; apellido: string; telefono: string };
  viaje?: { id: number; fecha: string; horaSalida: string; lugarSalida: string; precio: number; automovil?: string; itinerarios?: any[] };
  administrador?: { id: number; nombre: string };
}

export class ViajeEnt {
  id?: number;
  fecha: string = '';
  horaSalida: string = '';
  precio: number = 0;
  estado: string = 'activo';
  lugarSalida: string = '';
  automovil?: { id: number; placa: string };
  itinerarios?: any[];
}
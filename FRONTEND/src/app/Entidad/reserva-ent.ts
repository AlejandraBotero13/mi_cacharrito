import { UsuarioEnt } from './usuario-ent';
import { ViajeEnt } from './viaje-ent';
import { AdministradorEnt } from './administrador-ent';

export class ReservaEnt {
  id?: number;
  numeroAsiento: number = 0;
  fechaReserva?: string;
  estado?: string;
  totalPagar?: number;
  usuario?: UsuarioEnt;
  viaje?: ViajeEnt;
  administrador?: AdministradorEnt;
}
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ViajeEnt, ViajeResumen } from '../Entidad/viaje-ent';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ViajeServ {
  private url = `${environment.apiUrl}/viajes/v`;
  private urlAuto = `${environment.apiUrl}/automoviles`;

  constructor(private http: HttpClient) {}

  listarViajes(): Observable<ViajeEnt[]> {
    return this.http.get<ViajeEnt[]>(`${this.url}/listarViajes`);
  }

  guardarViaje(viaje: ViajeEnt): Observable<ViajeEnt> {
    const params: any = {
      fecha: viaje.fecha,
      horaSalida: viaje.horaSalida,
      precio: viaje.precio.toString(),
      lugarSalida: viaje.lugarSalida
    };
    if (viaje.estado) params.estado = viaje.estado;
    return this.http.post<ViajeEnt>(`${this.url}/crearViaje`, null, { params });
  }

  eliminarViaje(id: number): Observable<string> {
    return this.http.delete(`${this.url}/eliminarViaje`, { params: { id }, responseType: 'text' });
  }

  buscarPorId(id: number): Observable<ViajeEnt> {
    return this.http.get<ViajeEnt>(`${this.url}/buscarViaje`, { params: { id } });
  }

  asignarAutomovil(idViaje: number, idAuto: number): Observable<string> {
    return this.http.post(`${this.url}/asignarAutomovil`, null, {
      params: { idViaje, idAuto },
      responseType: 'text'
    });
  }

  idYPlaca(): Observable<ViajeResumen[]> {
    return this.http.get<ViajeResumen[]>(`${this.url}/idYPlaca`);
  }

  listarAutomoviles(): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/automoviles/au/listar`);
  }

  actualizarViaje(id: number, viaje: ViajeEnt): Observable<ViajeEnt> {
    const params: any = {
      id: id.toString(),
      fecha: viaje.fecha,
      horaSalida: viaje.horaSalida,
      precio: viaje.precio.toString(),
      lugarSalida: viaje.lugarSalida
    };
    if (viaje.estado) params.estado = viaje.estado;
    return this.http.post<ViajeEnt>(`${this.url}/actualizarViaje`, null, { params });
  }
}
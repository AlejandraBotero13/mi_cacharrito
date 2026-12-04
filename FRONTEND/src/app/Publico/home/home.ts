import { CommonModule } from '@angular/common';
import { Component, computed, OnInit, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ViajeServ } from '../../Servicio/viaje-serv';
import { ViajeEnt } from '../../Entidad/viaje-ent';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
  encapsulation: ViewEncapsulation.None
})
export class Home implements OnInit {

  viajes = signal<ViajeEnt[]>([]);
  filtroOrigen = signal('');
  filtroFecha = signal('');
  cargando = signal(false);

  // Para input date min
  hoy = new Date().toISOString().split('T')[0];

  viajesFiltrados = computed(() => {
    let resultado = this.viajes();
    const origen = this.filtroOrigen().trim().toLowerCase();
    const fecha = this.filtroFecha();

    if (origen) {
      resultado = resultado.filter(v =>
        v.lugarSalida?.toLowerCase().includes(origen)
      );
    }
    if (fecha) {
      resultado = resultado.filter(v => v.fecha === fecha);
    }
    return resultado;
  });

  constructor(private viajeServ: ViajeServ, private router: Router) {}

  ngOnInit(): void {
    this.cargarViajes();
  }

  cargarViajes(): void {
    this.cargando.set(true);
    this.viajeServ.listarViajes().subscribe({
      next: data => {
        this.viajes.set(data.filter(v => v.estado === 'activo'));
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }

  buscar(): void {
    // El computed ya filtra, solo recargamos si queremos traer del servidor
    // Opcional: implementar búsqueda en servidor para mejor performance
  }

  limpiarFiltros(): void {
    this.filtroOrigen.set('');
    this.filtroFecha.set('');
  }

  irAReservar(viaje: ViajeEnt): void {
    this.router.navigate(['/reservar', viaje.id]);
  }

  irALogin(): void {
    this.router.navigate(['/login']);
  }

  irARegistro(): void {
    this.router.navigate(['/registro']);
  }

  obtenerDestinosTexto(itinerarios: any[]): string {
    if (!itinerarios || itinerarios.length === 0) return 'Sin destinos';
    return itinerarios.map(i => i.destino?.nombre || i.nombre).join(' → ');
  }

  formatearFecha(fecha: string): string {
    const d = new Date(fecha + 'T00:00:00');
    return d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
  }
}
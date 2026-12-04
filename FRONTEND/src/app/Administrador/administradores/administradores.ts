import { Component, OnInit, signal, computed, ViewEncapsulation, ChangeDetectorRef } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdministradorServ } from '../../Servicio/administrador-serv';
import { AdministradorEnt, ReservaEnt } from '../../Entidad/administrador-ent';

@Component({
  selector: 'app-administradores',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe],
  templateUrl: './administradores.html',
  styleUrls: ['./administradores.css'],
  encapsulation: ViewEncapsulation.None
})
export class Administradores implements OnInit {

  admins = signal<AdministradorEnt[]>([]);
  paginaActual = signal(1);
  itemsPorPagina = 5;

  datosPaginados = computed(() => {
    const inicio = (this.paginaActual() - 1) * this.itemsPorPagina;
    const fin = inicio + this.itemsPorPagina;
    return this.admins().slice(inicio, fin);
  });

  totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.admins().length / this.itemsPorPagina))
  );

  cancelarReservaId = signal(0);
  modificarReservaData = signal({ idReserva: 0, numAsiento: null, idViaje: null, estado: '' });
  pagoReservaId = signal(0);
  viajeIdPasajeros = signal(0);
  pasajerosResultado = signal<any>(null);
  reservasDelDia = signal<ReservaEnt[]>([]);
  cargandoReserva = signal(false);

  modalReservasDelDia = signal(false);
  modalCancelarReserva = signal(false);
  modalModificarReserva = signal(false);
  modalRegistrarPago = signal(false);
  modalPasajerosViaje = signal(false);

  constructor(private adminServ: AdministradorServ, private router: Router, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    const sesion = localStorage.getItem('adminLogueado');
    if (!sesion) {
      this.router.navigate(['/login-admin']);
    } else {
      this.listarAdmins();
    }
  }

  private abrirModalId(id: string): void {
    const modal = document.getElementById(id);
    if (modal) modal.style.display = 'flex';
  }

  private cerrarModalId(id: string): void {
    const modal = document.getElementById(id);
    if (modal) modal.style.display = 'none';
  }

  listarAdmins(): void {
    this.adminServ.listar().subscribe(
      data => { this.admins.set(data); this.paginaActual.set(1); },
      () => alert('Error al cargar administradores')
    );
  }

  buscarAdmin(idInput?: string): void {
    const valor = idInput ?? (document.getElementById('idAdmin') as HTMLInputElement)?.value ?? '';
    const id = parseInt(valor);
    if (isNaN(id)) { this.listarAdmins(); return; }
    this.adminServ.buscarPorId(id).subscribe(
      admin => { this.admins.set([admin]); this.paginaActual.set(1); },
      () => { alert('No se encontró administrador con ese ID'); this.listarAdmins(); }
    );
  }

  cambiarPagina(nueva: number): void {
    if (nueva >= 1 && nueva <= this.totalPaginas()) {
      this.paginaActual.set(nueva);
    }
  }

  cerrarSesion(): void {
    localStorage.removeItem('adminLogueado');
    this.router.navigate(['/login-admin']);
  }

  abrirModalReservasDelDia(): void {
    this.reservasDelDia.set([]);
    this.adminServ.listarReservasDelDia().subscribe(
      data => { this.reservasDelDia.set(data); this.modalReservasDelDia.set(true); },
      () => alert('Error al obtener reservas del día')
    );
  }

  cerrarModalReservasDelDia(): void { this.modalReservasDelDia.set(false); }

  abrirModalCancelarReserva(): void {
    this.cancelarReservaId.set(0);
    this.modalCancelarReserva.set(true);
  }

  cerrarModalCancelarReserva(): void { this.modalCancelarReserva.set(false); }

  cancelarReserva(): void {
    if (!this.cancelarReservaId()) { alert('Ingrese el ID de la reserva'); return; }
    if (confirm(`¿Cancelar reserva #${this.cancelarReservaId()}?`)) {
      this.adminServ.cancelarReserva(this.cancelarReservaId()).subscribe(
        msg => { alert(msg); this.cerrarModalCancelarReserva(); },
        err => alert('Error: ' + (err.error || 'No se pudo cancelar'))
      );
    }
  }

  abrirModalModificarReserva(): void {
    this.modificarReservaData.set({ idReserva: 0, numAsiento: null, idViaje: null, estado: '' });
    this.cargandoReserva.set(false);
    this.modalModificarReserva.set(true);
  }

  cerrarModalModificarReserva(): void { this.modalModificarReserva.set(false); }

  buscarReservaParaModificar(): void {
    const id = this.modificarReservaData().idReserva;
    if (!id) return;
    this.cargandoReserva.set(true);
    this.adminServ.buscarReservaPorId(id).subscribe(
      (r: any) => {
        this.modificarReservaData.set({
          idReserva: r.id,
          numAsiento: r.numeroAsiento ?? r.numAsiento,
          idViaje: r.viaje?.id ?? r.idViaje,
          estado: r.estado || ''
        });
        this.cargandoReserva.set(false);
        this.cdr.detectChanges();
      },
      (err) => {
        alert(err.status === 404 ? 'No existe una reserva con ese ID' : 'Error: ' + err.message);
        this.cargandoReserva.set(false);
        this.cdr.detectChanges();
      }
    );
  }

  modificarReserva(): void {
    if (!this.modificarReservaData().idReserva) { alert('Ingrese el ID de la reserva'); return; }
    const { idReserva, numAsiento, idViaje, estado } = this.modificarReservaData();
    this.adminServ.modificarReserva(idReserva, numAsiento, idViaje, estado).subscribe(
      () => { alert('Reserva modificada correctamente'); this.cerrarModalModificarReserva(); },
      err => alert('Error: ' + (err.error || 'No se pudo modificar'))
    );
  }

  abrirModalRegistrarPago(): void {
    this.pagoReservaId.set(0);
    this.modalRegistrarPago.set(true);
  }

  cerrarModalRegistrarPago(): void { this.modalRegistrarPago.set(false); }

  registrarPago(): void {
    if (!this.pagoReservaId()) { alert('Ingrese el ID de la reserva'); return; }
    this.adminServ.registrarPago(this.pagoReservaId()).subscribe(
      msg => { alert(msg); this.cerrarModalRegistrarPago(); },
      err => alert('Error: ' + (err.error || 'No se pudo registrar el pago'))
    );
  }

  abrirModalPasajerosViaje(): void {
    this.viajeIdPasajeros.set(0);
    this.pasajerosResultado.set(null);
    this.modalPasajerosViaje.set(true);
  }

  cerrarModalPasajerosViaje(): void { this.modalPasajerosViaje.set(false); }

  verPasajerosViaje(): void {
    if (!this.viajeIdPasajeros()) { alert('Ingrese el ID del viaje'); return; }
    this.adminServ.pasajerosViaje(this.viajeIdPasajeros()).subscribe(
      data => { this.pasajerosResultado.set(data); this.cdr.detectChanges(); },
      err => alert('Error: ' + (err.error || 'No se encontró el viaje'))
    );
  }
}
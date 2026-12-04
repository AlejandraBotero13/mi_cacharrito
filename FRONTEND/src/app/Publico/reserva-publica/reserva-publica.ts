import { CommonModule } from '@angular/common';
import { Component, computed, OnInit, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ReservaServ } from '../../Servicio/reserva-serv';
import { ViajeServ } from '../../Servicio/viaje-serv';
import { ReservaEnt } from '../../Entidad/reserva-ent';
import { ViajeEnt } from '../../Entidad/viaje-ent';

interface FilaBus {
  numero: number;
  asientos: { A: number; B: number; C: number; D: number };
}

interface PasajeroInfo {
  cc: string;
  nombre: string;
  apellido: string;
  telefono: string;
  email: string;
  fechaNacimiento: string;
}

@Component({
  selector: 'app-reserva-publica',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './reserva-publica.html',
  styleUrl: './reserva-publica.css',
  encapsulation: ViewEncapsulation.None
})
export class ReservaPublica implements OnInit {

  viaje = signal<ViajeEnt | null>(null);
  asientosDisponibles = signal<number[]>([]);
  asientosOcupados = signal<number[]>([]);

  asientoSeleccionado = signal<number | null>(null);
  cargando = signal(false);
  error = signal('');
  exito = signal(false);
  reservaCreada = signal<ReservaEnt | null>(null);

  // Datos del pasajero (sin necesidad de cuenta previa)
  pasajero: PasajeroInfo = {
    cc: '',
    nombre: '',
    apellido: '',
    telefono: '',
    email: '',
    fechaNacimiento: ''
  };

  // Nombre del conductor (se puede obtener del viaje/automovil)
  nombreConductor = signal<string>('');

  // Computed para organizar asientos en filas de bus (4 columnas: A, B, pasillo, C, D)
  // Solo incluye asientos válidos (> 0)
  filasAsientos = computed<FilaBus[]>(() => {
    const total = this.totalAsientos;
    const filas: FilaBus[] = [];
    let contador = 1;

    while (contador <= total) {
      const fila: FilaBus = {
        numero: filas.length + 1,
        asientos: { A: 0, B: 0, C: 0, D: 0 }
      };

      // Columna A (ventana izquierda)
      if (contador <= total) fila.asientos.A = contador++;
      // Columna B (pasillo izquierda)
      if (contador <= total) fila.asientos.B = contador++;
      // Columna C (pasillo derecha)
      if (contador <= total) fila.asientos.C = contador++;
      // Columna D (ventana derecha)
      if (contador <= total) fila.asientos.D = contador++;

      // Solo agregar fila si tiene al menos un asiento válido
      if (fila.asientos.A > 0 || fila.asientos.B > 0 || fila.asientos.C > 0 || fila.asientos.D > 0) {
        filas.push(fila);
      }
    }

    return filas;
  });

  // Helper para verificar si un asiento es válido (> 0)
  esAsientoValido = (num: number): boolean => num > 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private reservaServ: ReservaServ,
    private viajeServ: ViajeServ
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.cargarViaje(+id);
    } else {
      this.router.navigate(['/']);
    }
  }

  cargarViaje(id: number): void {
    this.cargando.set(true);
    this.viajeServ.buscarPorId(id).subscribe({
      next: v => {
        this.viaje.set(v);
        this.cargarAsientos(v.id);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('Viaje no encontrado');
        this.cargando.set(false);
        setTimeout(() => this.router.navigate(['/']), 2000);
      }
    });
  }

  cargarAsientos(viajeId: number): void {
    this.reservaServ.verDisponibilidad(viajeId).subscribe({
      next: asientos => {
        this.asientosDisponibles.set(asientos);
        // Asientos ocupados = total - disponibles
        const total = this.viaje()?.automovil?.capacidad || 40;
        const ocupados: number[] = [];
        for (let i = 1; i <= total; i++) {
          if (!asientos.includes(i)) ocupados.push(i);
        }
        this.asientosOcupados.set(ocupados);
      },
      error: () => this.error.set('Error al cargar asientos')
    });
  }

  seleccionarAsiento(asiento: number): void {
    if (this.asientosDisponibles().includes(asiento)) {
      this.asientoSeleccionado.set(asiento);
    }
  }

  crearReserva(): void {
    this.error.set('');
    this.exito.set(false);

    if (!this.viaje()) {
      this.error.set('Viaje no válido');
      return;
    }

    if (!this.asientoSeleccionado()) {
      this.error.set('Seleccione un asiento');
      return;
    }

    // Validar datos del pasajero
    if (!this.pasajero.cc.trim() || !this.pasajero.nombre.trim() ||
        !this.pasajero.apellido.trim() || !this.pasajero.telefono.trim()) {
      this.error.set('Complete todos los campos obligatorios');
      return;
    }

    // Validar cédula (solo números)
    if (!/^\d+$/.test(this.pasajero.cc)) {
      this.error.set('La cédula debe contener solo números');
      return;
    }

    // Validar teléfono
    if (!/^\d{7,15}$/.test(this.pasajero.telefono)) {
      this.error.set('Teléfono inválido (7-15 dígitos)');
      return;
    }

    // Validar email si se proporciona
    if (this.pasajero.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.pasajero.email)) {
      this.error.set('Email inválido');
      return;
    }

    this.cargando.set(true);

    const asiento = this.asientoSeleccionado()!;
    const viajeId = this.viaje()!.id!;

    this.reservaServ.crearPasajero(
      asiento,
      viajeId,
      this.pasajero.cc,
      this.pasajero.nombre,
      this.pasajero.apellido,
      this.pasajero.telefono,
      this.pasajero.email,
      this.pasajero.fechaNacimiento || undefined
    ).subscribe({
      next: reserva => {
        this.cargando.set(false);
        this.exito.set(true);
        this.reservaCreada.set(reserva);
      },
      error: err => {
        this.cargando.set(false);
        this.error.set(err.error?.message || 'Error al crear reserva: ' + err.message);
      }
    });
  }

  volverInicio(): void {
    this.router.navigate(['/']);
  }

  obtenerDestinosTexto(itinerarios: any[]): string {
    if (!itinerarios || itinerarios.length === 0) return 'Sin destinos';
    return itinerarios.map(i => i.destino?.nombre || i.nombre).join(' → ');
  }

  formatearFecha(fecha: string): string {
    const d = new Date(fecha + 'T00:00:00');
    return d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  obtenerUbicacionAsiento(asiento: number): string {
    // Determinar columna basada en el número de asiento (configuración 2+2)
    const posEnFila = ((asiento - 1) % 4);
    switch (posEnFila) {
      case 0: return 'Ventana izquierda';
      case 1: return 'Pasillo izquierdo';
      case 2: return 'Pasillo derecho';
      case 3: return 'Ventana derecha';
      default: return '';
    }
  }

  get totalAsientos(): number {
    return this.viaje()?.automovil?.capacidad || 40;
  }

  get asientosArray(): number[] {
    return Array.from({ length: this.totalAsientos }, (_, i) => i + 1);
  }
}
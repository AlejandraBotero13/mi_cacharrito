import { CommonModule } from '@angular/common';
import { Component, OnInit, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UsuarioServ } from '../../Servicio/usuario-serv';
import { UsuarioEnt } from '../../Entidad/usuario-ent';

@Component({
  selector: 'app-registro-viajero',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './registro-viajero.html',
  styleUrl: './registro-viajero.css',
  encapsulation: ViewEncapsulation.None
})
export class RegistroViajero implements OnInit {

  usuario: UsuarioEnt = new UsuarioEnt();
  cargando = signal(false);
  error = signal('');
  exito = signal(false);

  // Fecha máxima para fechaNacimiento (hoy - 18 años)
  maxFecha = new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split('T')[0];

  constructor(private usuarioServ: UsuarioServ, private router: Router) {}

  ngOnInit(): void {}

  registrar(): void {
    this.error.set('');
    this.exito.set(false);

    if (!this.usuario.cc || !this.usuario.nombre || !this.usuario.apellido ||
        !this.usuario.fechaNacimiento || !this.usuario.telefono) {
      this.error.set('Complete todos los campos obligatorios');
      return;
    }

    // Validar formato de cédula (solo números)
    if (!/^\d+$/.test(this.usuario.cc)) {
      this.error.set('La cédula debe contener solo números');
      return;
    }

    // Validar teléfono
    if (!/^\d{7,15}$/.test(this.usuario.telefono)) {
      this.error.set('Teléfono inválido (7-15 dígitos)');
      return;
    }

    // Validar edad (mayor de 18)
    const nacimiento = new Date(this.usuario.fechaNacimiento);
    const hoy = new Date();
    const edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
      // ya restamos 1 arriba
    }
    if (edad < 18) {
      this.error.set('Debe ser mayor de 18 años');
      return;
    }

    this.cargando.set(true);

    this.usuarioServ.guardarUsuario(this.usuario).subscribe({
      next: data => {
        this.cargando.set(false);
        if (data !== null) {
          this.exito.set(true);
          // Guardar en localStorage para auto-login
          localStorage.setItem('usuarioViajero', JSON.stringify(data));
          setTimeout(() => this.router.navigate(['/']), 2000);
        } else {
          this.error.set('No se pudo registrar el usuario');
        }
      },
      error: err => {
        this.cargando.set(false);
        this.error.set(err.error?.message || 'Error al registrar: ' + err.message);
      }
    });
  }

  irALogin(): void {
    this.router.navigate(['/login']);
  }
}
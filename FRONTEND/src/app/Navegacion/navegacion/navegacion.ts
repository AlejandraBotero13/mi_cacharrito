import { CommonModule } from '@angular/common';
import { Component, OnInit, HostListener, signal } from '@angular/core';
import { Router, NavigationEnd, RouterLink } from '@angular/router';

type UserType = 'none' | 'admin';

@Component({
  selector: 'app-navegacion',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './navegacion.html',
  styleUrl: './navegacion.css',
})
export class Navegacion implements OnInit {
  menuAbierto = signal(false);
  perfilAbierto = signal(false);
  userType = signal<UserType>('none');
  userNombre = signal('');
  userIniciales = signal('');

  constructor(public router: Router) {}

  ngOnInit() {
    this.actualizarEstadoLogin();
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.actualizarEstadoLogin();
      }
    });
  }

  actualizarEstadoLogin() {
    // Verificar admin
    const adminRaw = localStorage.getItem('adminLogueado');
    if (adminRaw) {
      const admin = JSON.parse(adminRaw);
      this.userType.set('admin');
      this.userNombre.set(admin.nombre || admin.usuario || 'Admin');
      this.userIniciales.set(this.obtenerIniciales(this.userNombre()));
      return;
    }

    // Sin sesión admin
    this.userType.set('none');
    this.userNombre.set('');
    this.userIniciales.set('');
  }

  obtenerIniciales(nombre: string): string {
    return nombre
      .split(' ')
      .slice(0, 2)
      .map((p: string) => p[0]?.toUpperCase() || '')
      .join('');
  }

  toggleMenu() {
    this.menuAbierto.update(v => !v);
  }

  togglePerfil(event: Event) {
    event.stopPropagation();
    this.perfilAbierto.update(v => !v);
  }

  @HostListener('document:click')
  cerrarPerfil() {
    this.perfilAbierto.set(false);
  }

  logout() {
    localStorage.removeItem('adminLogueado');
    this.actualizarEstadoLogin();
    this.perfilAbierto.set(false);
    this.router.navigate(['/']);
  }

  irALogin() {
    this.router.navigate(['/login-admin']);
  }
}
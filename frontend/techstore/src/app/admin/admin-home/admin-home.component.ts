import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
@Component({
  selector: 'app-admin-home',
  standalone: true,
  imports: [ToastModule, ButtonModule, CardModule],
  providers: [MessageService],
  templateUrl: './admin-home.component.html',
  styleUrls: ['./admin-home.component.css']
})
export class AdminHomeComponent {

  constructor(
    private router: Router,
    private auth: AuthService,
    private messageService: MessageService
  ) { }

  irGestionar() {
    this.router.navigate(['/admin/gestionar-productos']);
  }

  irDashboard() {
    this.router.navigate(['/admin/dashboard']);
  }

  irConfigAdmin() {
    this.router.navigate(['/admin/config']);
  }

  cerrarSesion() {
    this.auth.logout();

    this.messageService.add({
      severity: 'success',
      summary: 'Sesión cerrada',
      detail: 'Has salido del panel de administración'
    });

    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 500);
  }
}

import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {

  sidebarVisible = true;

  constructor(private auth: AuthService) {}

  ngOnInit(): void {
    const token = this.auth.getToken();

    // Si NO hay token → borrar usuario guardado
    if (!token) {
      this.auth.logout(); // limpia token + usuario + emite cambio global
    }
  }
}

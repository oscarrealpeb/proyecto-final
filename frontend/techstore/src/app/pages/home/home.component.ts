import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';

import { Divider } from 'primeng/divider';
// Necesario para <p-iconField>
import { IconField } from 'primeng/iconfield';
import { InputText } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';

import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NavbarComponent,
    FooterComponent,
    CardModule,
    Divider,
    IconField,
    InputText  
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {

  //Ahora sí está dentro de la clase
  terminoBusqueda: string = '';

  constructor(
    private router: Router
  ) { }

  buscar() {
    const termino = this.terminoBusqueda.trim();

    this.router.navigate(['/productos'], {
      queryParams: { buscar: termino }
    });
  }

}

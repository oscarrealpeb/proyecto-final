import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { LoginRequest } from '../../core/models/login';

// PrimeNG
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { CommonModule } from '@angular/common';

import { ActivatedRoute } from '@angular/router';
import { FooterComponent } from "../../shared/components/footer/footer.component";
import { NavbarComponent } from "../../shared/components/navbar/navbar.component";

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    MessageModule,
    CardModule,
    ToastModule,
    RouterModule,
    CommonModule,
    FooterComponent,
    NavbarComponent
],
  providers: [MessageService],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  
})


export class LoginComponent implements OnInit {

  cargando = false;
  form!: FormGroup;
  redirectA?: string | null = null;


  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.redirectA = params['redirect'] || null;
    });
  }

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private messageService: MessageService,
    private route: ActivatedRoute   // ← NUEVO
  ) {

  


    this.form = this.fb.group({
      correo: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  campoInvalido(campo: string) {
    const control = this.form.get(campo);
    return control?.invalid && control?.touched;
  }

  login() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.cargando = true;

    const request: LoginRequest = {
      correo: this.form.value.correo!,
      password: this.form.value.password!
    };

    this.authService.login(request).subscribe({
      next: () => {
        // Toast verde
        this.messageService.add({
          severity: 'success',
          summary: 'Hola!',
          detail: 'Sesión iniciada correctamente',
          life: 2000
        });

        // Delay para permitir que el toast aparezca
        setTimeout(() => {
          this.authService.getPerfil().subscribe({
            next: (usuario) => {
              this.authService.guardarUsuario(usuario);
              if (this.redirectA) {
                this.router.navigate([`/${this.redirectA}`]);
              } else {
                this.router.navigate(['/']);
              }

              this.cargando = false;
            },
            error: () => {
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'No se pudo obtener el perfil.',
                life: 2500
              });
              this.cargando = false;
            }
          });
        }, 800);  // delay xd
      },

      // Manejo REAL de errores del login
      error: (err) => {
        this.cargando = false;

        const mensaje =
          typeof err.error === 'string'
            ? err.error
            : err.error?.message;


        if (mensaje === 'CorreoNoEncontrado') {
          this.messageService.add({
            severity: 'error',
            summary: 'Correo no encontrado',
            detail: 'No existe una cuenta con este correo.',
            life: 2500
          });
          return;
        }

        if (mensaje === 'ContraseñaIncorrecta') {
          this.messageService.add({
            severity: 'warn',
            summary: 'Contraseña incorrecta',
            detail: 'Revisa la contraseña e inténtalo nuevamente.',
            life: 2500
          });
          return;
        }

        // Cualquier otro error
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo iniciar sesión.',
          life: 2500
        });
      }
    });
  }

}

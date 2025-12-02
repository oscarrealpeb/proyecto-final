import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

import { InputText } from 'primeng/inputtext';
import { Password } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { Message } from 'primeng/message';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { NavbarComponent } from "../../shared/components/navbar/navbar.component";

import { FooterComponent } from '../../shared/components/footer/footer.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputText,
    Password,
    ButtonModule,
    Message,
    CardModule,
    ToastModule,
    NavbarComponent,
    FooterComponent
],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
  providers: [MessageService, FooterComponent]
})
export class RegisterComponent {

  form!: FormGroup;
  cargando = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private messageService: MessageService
  ) {
    this.crearFormulario();
  }

  crearFormulario() {
    this.form = this.fb.group(
      {
        nombres: ['', Validators.required],
        apellidos: ['', Validators.required],
        telefono: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
        correo: ['', [Validators.required, Validators.email]],
        departamento: ['', Validators.required],
        ciudad: ['', Validators.required],
        tipoCalle: ['', Validators.required],
        numero1: ['', [Validators.required, Validators.pattern(/^[0-9]+$/)]],
        numero2: ['', Validators.required],
        complemento: ['', Validators.required],
        codigoPostal: [''],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmarPassword: ['', Validators.required]
      },
      { validators: this.validarPassword }
    );
  }

  validarPassword(form: FormGroup) {
    const pass = form.get('password')?.value;
    const conf = form.get('confirmarPassword')?.value;
    return pass === conf ? null : { noCoinciden: true };
  }

  campoInvalido(nombre: string) {
    const campo = this.form.get(nombre);
    return campo?.invalid && campo?.touched;
  }

  registrar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.cargando = true;

    const request = { ...this.form.value };

    this.auth.register(request).subscribe({
      next: () => {
        this.cargando = false;

        this.messageService.add({
          severity: 'success',
          summary: 'Registro exitoso',
          detail: 'Tu cuenta se creó correctamente',
          life: 2500
        });

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },
      error: (err) => {
        this.cargando = false;

        const mensaje = err.error?.message || 'Error desconocido';

        if (mensaje === "El correo ya está registrado") {
          this.messageService.add({
            severity: 'warn',
            summary: 'Correo en uso',
            detail: mensaje,
            life: 2500
          });
          return;
        }

        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: mensaje,
          life: 2500
        });
      }
    });
  }
}


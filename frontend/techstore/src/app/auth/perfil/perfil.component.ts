import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ValidationErrors,
  ReactiveFormsModule
} from '@angular/forms';

import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { Usuario } from '../../core/models/usuario';

import { MessageModule } from 'primeng/message';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { NavbarComponent } from "../../shared/components/navbar/navbar.component";
import { FooterComponent } from "../../shared/components/footer/footer.component";

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    CardModule,
    MessageModule,
    ToastModule,
    ConfirmDialog,
    NavbarComponent,
    FooterComponent
],
  templateUrl: './perfil.component.html',
  styleUrls: ['./perfil.component.css'],
  providers: [ConfirmationService, MessageService]
})
export class PerfilComponent implements OnInit {

  form!: FormGroup;
  usuario: Usuario | null = null;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) { }

  // -----------------------------------------------------
  // Validator: contraseñas iguales
  // -----------------------------------------------------
  contraseñasIguales(group: FormGroup): ValidationErrors | null {
    const pass = group.get('password')?.value;
    const conf = group.get('confirmarPassword')?.value;
    return pass && conf && pass !== conf ? { noCoinciden: true } : null;
  }

  // -----------------------------------------------------
  // Inicialización
  // -----------------------------------------------------
  ngOnInit(): void {

    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.auth.getPerfil().subscribe({
      next: (usuario) => {
        this.usuario = usuario;
        this.crearFormulario(usuario);
      },
      error: () => this.router.navigate(['/login'])
    });
  }

  // -----------------------------------------------------
  // Crear formulario
  // -----------------------------------------------------
  crearFormulario(usuario: Usuario) {
    this.form = this.fb.group(
      {
        nombres: [usuario.nombres, Validators.required],
        apellidos: [usuario.apellidos, Validators.required],
        telefono: [
          usuario.telefono,
          [Validators.required, Validators.pattern(/^\d{10}$/)]
        ],
        correo: [usuario.correo, [Validators.required, Validators.email]],

        departamento: [usuario.departamento, Validators.required],
        ciudad: [usuario.ciudad, Validators.required],
        tipoCalle: [usuario.tipoCalle, Validators.required],
        numero1: [usuario.numero1, [Validators.required, Validators.pattern(/^[0-9]+$/)]],
        numero2: [usuario.numero2, Validators.required],
        complemento: [usuario.complemento, Validators.required],

        codigoPostal: [usuario.codigoPostal],

        password: ['', Validators.minLength(6)],

        confirmarPassword: ['']
      },
      { validators: this.contraseñasIguales }
    );
  }

  campoInvalido(campo: string): boolean {
    const control = this.form.get(campo);
    return !!control && control.invalid && control.touched;
  }

  // =====================================================
  // CONFIRMAR GUARDAR CAMBIOS
  // =====================================================
  confirmarGuardar(event: Event) {
    if (this.form.invalid || this.form.pristine) return;

    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: '¿Deseas guardar los cambios?',
      header: 'Confirmar',
      icon: 'pi pi-check-circle',

      acceptLabel: 'Guardar',
      rejectLabel: 'Cancelar',

      acceptButtonProps: { severity: 'primary' },
      rejectButtonProps: { severity: 'secondary', outlined: true },

      accept: () => this.guardarCambios(),
    });
  }


  // =====================================================
  // GUARDAR CAMBIOS DE PERFIL
  // =====================================================
  guardarCambios(): void {

    const data = { ...this.form.value };

    if (!data.password || data.password.trim().length === 0) {
      delete data.password;
      delete data.confirmarPassword;
    }

    this.auth.actualizarPerfil(data).subscribe({
      next: (usuarioActualizado) => {

        this.auth.guardarUsuario(usuarioActualizado);
        this.auth.emitirCambioUsuario(usuarioActualizado);

        this.form.patchValue({ password: '', confirmarPassword: '' });
        this.form.markAsPristine();

        this.messageService.add({
          severity: 'success',
          summary: 'Perfil actualizado',
          detail: 'Los cambios se guardaron correctamente'
        });
      },
      error: (err) => {

        const msg = err?.error?.message;

        // === Error por correo duplicado ===
        if (msg === "El correo ya está registrado" || msg === "El correo ya está en uso") {
          this.messageService.add({
            severity: 'warn',
            summary: 'Correo en uso',
            detail: 'Ese correo ya pertenece a otra cuenta'
          });
          return;
        }

        // === Otros errores ===
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo actualizar el perfil'
        });
      }

    });
  }



  // =====================================================
  // CONFIRMAR ELIMINAR CUENTA
  // =====================================================
  confirmarEliminar(event: Event) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Esta acción es irreversible. ¿Deseas eliminar tu cuenta?',
      header: 'Eliminar Cuenta',
      icon: 'pi pi-exclamation-triangle',

      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',

      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },

      accept: () => this.eliminarCuenta(),
    });
  }

  // =====================================================
  // ELIMINAR CUENTA
  // =====================================================
  eliminarCuenta(): void {

    this.auth.eliminarCuenta().subscribe({
      next: () => {

        this.messageService.add({
          severity: 'success',
          summary: 'Cuenta eliminada',
          detail: 'Tu cuenta ha sido eliminada correctamente'
        });

        // Navegar después de un pequeño delay
        setTimeout(() => {
          this.auth.logout();
          this.router.navigate(['/']);
        }, 500);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo eliminar la cuenta'
        });
      }
    });
  }


}

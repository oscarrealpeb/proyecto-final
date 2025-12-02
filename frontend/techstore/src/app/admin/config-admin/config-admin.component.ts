import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { MessageModule } from 'primeng/message';

@Component({
  selector: 'app-config-admin',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,

    // PrimeNG
    InputTextModule,
    PasswordModule,
    ButtonModule,
    CardModule,
    DialogModule,
    ToastModule,
    MessageModule
  ],
  templateUrl: './config-admin.component.html',
  styleUrls: ['./config-admin.component.css'],
  providers: [MessageService]
})
export class ConfigAdminComponent implements OnInit {

  form!: FormGroup;
  dialogVisible = false;
  passwordConfirm = '';
  loading = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private messageService: MessageService
  ) { }

  // =====================================================
  campoInvalido(campo: string) {
    const c = this.form.get(campo);
    return c && c.invalid && c.touched;
  }
  // =====================================================


  // =====================================================
  // VALIDAR PASSWORD = PASSWORD CONFIRMAR
  // =====================================================
  passwordsIguales(group: FormGroup) {
    const p1 = group.get('password')?.value;
    const p2 = group.get('confirmarPassword')?.value;

    // Caso 1: NO quiere cambiar contraseña (ambas vacías) → es válido
    if (!p1 && !p2) return null;

    // Caso 2: password demasiado corta
    if (p1 && p1.length < 6) return { passwordCorta: true };

    // Caso 3: contraseñas no coinciden
    if (p1 !== p2) return { noCoinciden: true };

    return null;
  }


  // =====================================================
  // CARGAR PERFIL DEL ADMIN AL INICIAR
  // =====================================================
  ngOnInit(): void {
    this.auth.getPerfil().subscribe({
      next: usuario => {
        this.form = this.fb.group(
          {
            nombres: [usuario.nombres, Validators.required],
            apellidos: [usuario.apellidos, Validators.required],
            correo: [usuario.correo, [Validators.required, Validators.email]],

            password: ['', [Validators.minLength(6)]],
            confirmarPassword: ['']
          },
          { validators: this.passwordsIguales.bind(this) }
        );

      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar la información del administrador'
        });
      }
    });
  }

  // =====================================================
  // ABRIR DIÁLOGO DE VERIFICACIÓN
  // =====================================================
  abrirDialog() {
    if (this.form.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Campos inválidos',
        detail: 'Corrige los errores antes de continuar'
      });
      return;
    }

    this.dialogVisible = true;
    this.passwordConfirm = '';
  }


  // =====================================================
  // CONFIRMAR CONTRASEÑA Y ENVIAR PATCH
  // =====================================================
  confirmarPassword() {
    const pass = this.passwordConfirm.trim();

    if (!pass) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Advertencia',
        detail: 'Debe ingresar su contraseña para confirmar los cambios'
      });
      return;
    }

    this.loading = true;

    this.auth.verifyPassword(pass).subscribe({
      next: resp => {
        this.loading = false;

        // AQUÍ ESTABA EL BUG
        if (!resp.valid) {
          this.messageService.add({
            severity: 'error',
            summary: 'Contraseña incorrecta',
            detail: 'La contraseña ingresada no coincide'
          });
          return;
        }

        // Si la contraseña es correcta...
        this.dialogVisible = false;
        this.guardarCambios();
      },
      error: () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo verificar la contraseña'
        });
      }
    });
  }


  // =====================================================
  // GUARDAR CAMBIOS (PATCH)
  // =====================================================
  guardarCambios() {
    const data: any = {
      nombres: this.form.value.nombres,
      apellidos: this.form.value.apellidos,
      correo: this.form.value.correo
    };

    // Solo enviar password si el admin escribió algo
    if (this.form.value.password?.trim()) {
      data.password = this.form.value.password;
    }

    this.auth.editarParcial(data).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Actualizado',
          detail: 'Configuración actualizada correctamente'
        });

        // Limpiar campos de password
        this.form.patchValue({ password: '', confirmarPassword: '' });
      },
      error: (err) => {
        const msg =
          typeof err.error === 'string'
            ? err.error
            : err.error?.message;

        if (msg === "El correo ya está registrado" || msg === "CorreoDuplicado") {
          this.messageService.add({
            severity: 'warn',
            summary: 'Correo en uso',
            detail: 'Ese correo ya pertenece a otra cuenta'
          });
          return;
        }

        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo actualizar el perfil'
        });
      }

    });
  }


  get pass() {
    return this.form.get('password')?.value ?? '';
  }

  get pass2() {
    return this.form.get('confirmarPassword')?.value ?? '';
  }

  get botonDeshabilitado() {
    // Caso 1: uno está vacío y el otro no
    if ((this.pass && !this.pass2) || (!this.pass && this.pass2)) return true;

    // Caso 2: ambos tienen algo pero son inválidos
    if (this.pass && this.pass2 && this.form.invalid) return true;

    return false; // Todo ok → botón habilitado
  }

}

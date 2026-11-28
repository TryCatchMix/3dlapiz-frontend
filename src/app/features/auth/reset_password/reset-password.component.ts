import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center">
      <div class="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
        <h2 class="text-2xl font-semibold text-yellow-400 mb-4">Nueva contraseña</h2>
        <div class="alert" [class.show]="showAlert" [class.error]="isError">
          {{ alertMessage }}
        </div>

        <div *ngIf="invalidLink" class="text-red-400 text-sm mb-4">
          El enlace de recuperación no es válido o ha caducado.
          <a routerLink="/forgot-password" class="text-yellow-400 hover:underline">Solicita uno nuevo</a>.
        </div>

        <form *ngIf="!invalidLink && !success" [formGroup]="resetForm" (ngSubmit)="onSubmit()">
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-300">Nueva contraseña</label>
            <input type="password" formControlName="password" autocomplete="new-password" class="mt-1 p-2 w-full rounded bg-gray-700 text-white">
            <div *ngIf="resetForm.get('password')?.invalid && resetForm.get('password')?.touched" class="text-red-400 text-sm mt-1">
              <div *ngIf="resetForm.get('password')?.errors?.['required']">La contraseña es obligatoria</div>
              <div *ngIf="resetForm.get('password')?.errors?.['minlength']">Mínimo 8 caracteres</div>
            </div>
          </div>

          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-300">Confirmar contraseña</label>
            <input type="password" formControlName="password_confirmation" autocomplete="new-password" class="mt-1 p-2 w-full rounded bg-gray-700 text-white">
            <div *ngIf="resetForm.errors?.['mismatch'] && resetForm.get('password_confirmation')?.touched" class="text-red-400 text-sm mt-1">
              Las contraseñas no coinciden
            </div>
          </div>

          <button type="submit" [disabled]="isSubmitting" class="bg-yellow-400 text-gray-800 py-2 px-4 rounded-full font-semibold hover:bg-yellow-500 transition w-full">
            {{ isSubmitting ? 'Guardando...' : 'Restablecer contraseña' }}
          </button>
        </form>

        <div *ngIf="success" class="text-center">
          <p class="text-green-400 mb-4">Tu contraseña se ha actualizado correctamente.</p>
          <a routerLink="/login" class="bg-yellow-400 text-gray-800 py-2 px-4 rounded-full font-semibold hover:bg-yellow-500 transition inline-block">Iniciar sesión</a>
        </div>

        <p *ngIf="!success" class="mt-4 text-sm text-gray-400 text-center">
          <a routerLink="/login" class="text-yellow-400 hover:underline">Volver a iniciar sesión</a>
        </p>
      </div>
    </div>
  `,
  styleUrls: ['../auth.component.scss']
})
export class ResetPasswordComponent implements OnInit {
  resetForm!: FormGroup;
  showAlert = false;
  isError = false;
  alertMessage = '';
  isSubmitting = false;
  invalidLink = false;
  success = false;

  private token = '';
  private email = '';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';
    this.email = this.route.snapshot.queryParamMap.get('email') ?? '';

    if (!this.token || !this.email) {
      this.invalidLink = true;
    }

    this.resetForm = this.formBuilder.group(
      {
        password: ['', [Validators.required, Validators.minLength(8)]],
        password_confirmation: ['', [Validators.required]]
      },
      { validators: this.passwordsMatch }
    );
  }

  private passwordsMatch(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirmation = group.get('password_confirmation')?.value;
    return password === confirmation ? null : { mismatch: true };
  }

  onSubmit(): void {
    if (this.resetForm.invalid) {
      Object.keys(this.resetForm.controls).forEach(key => {
        this.resetForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.isSubmitting = true;

    this.authService.resetPassword({
      token: this.token,
      email: this.email,
      password: this.resetForm.value.password,
      password_confirmation: this.resetForm.value.password_confirmation
    }).subscribe({
      next: () => {
        this.success = true;
        this.isSubmitting = false;
      },
      error: (err) => {
        let errorMsg = 'No se pudo restablecer la contraseña. El enlace puede haber caducado.';
        if (err.data && err.data.message) {
          errorMsg = err.data.message;
        } else if (err.error) {
          errorMsg = err.error;
        }
        this.showAlertMessage(errorMsg, true);
        this.isSubmitting = false;
      }
    });
  }

  showAlertMessage(message: string, isError: boolean): void {
    this.alertMessage = message;
    this.isError = isError;
    this.showAlert = true;
    setTimeout(() => (this.showAlert = false), 5000);
  }
}

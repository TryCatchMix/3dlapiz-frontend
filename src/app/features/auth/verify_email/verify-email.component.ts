import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center">
      <div class="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md text-center">
        <h2 class="text-2xl font-semibold text-yellow-400 mb-4">Verificación de correo</h2>

        <div *ngIf="loading" class="text-gray-300">
          Verificando tu correo electrónico...
        </div>

        <div *ngIf="!loading && success">
          <p class="text-green-400 mb-4">¡Tu correo se ha verificado correctamente!</p>
          <a routerLink="/login" class="bg-yellow-400 text-gray-800 py-2 px-4 rounded-full font-semibold hover:bg-yellow-500 transition inline-block">Iniciar sesión</a>
        </div>

        <div *ngIf="!loading && !success">
          <p class="text-red-400 mb-4">{{ errorMessage }}</p>
          <a routerLink="/login" class="text-yellow-400 hover:underline">Volver a iniciar sesión</a>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['../auth.component.scss']
})
export class VerifyEmailComponent implements OnInit {
  loading = true;
  success = false;
  errorMessage = 'El enlace de verificación no es válido o ha caducado.';

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.queryParamMap.get('id');
    const hash = this.route.snapshot.queryParamMap.get('hash');

    if (!id || !hash) {
      this.loading = false;
      this.success = false;
      return;
    }

    this.authService.verifyEmail(id, hash).subscribe({
      next: () => {
        this.success = true;
        this.loading = false;
      },
      error: (err) => {
        if (err.data && err.data.message) {
          this.errorMessage = err.data.message;
        }
        this.success = false;
        this.loading = false;
      }
    });
  }
}

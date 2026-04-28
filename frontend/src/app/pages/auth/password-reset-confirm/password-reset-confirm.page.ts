import { Component } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { Router } from '@angular/router';

@Component({
  selector: 'app-password-reset-confirm',
  templateUrl: './password-reset-confirm.page.html',
  styleUrls: ['./password-reset-confirm.page.scss'],
  standalone: false,
})
export class PasswordResetConfirmPage {
  token = '';
  newPassword = '';
  loading = false;

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
    private readonly toastController: ToastController,
  ) {
    const url = new URL(window.location.href);
    this.token = url.searchParams.get('token') || '';
  }

  submit(): void {
    if (!this.token.trim() || !this.newPassword || this.loading) {
      return;
    }

    this.loading = true;
    this.http.post<any>(`${environment.apiUrl}/auth/password-reset/confirm`, {
      token: this.token.trim(),
      new_password: this.newPassword,
    }).subscribe({
      next: async (res) => {
        this.loading = false;
        await this.presentToast(res?.message || 'Password updated.');
        void this.router.navigateByUrl('/login');
      },
      error: async (err) => {
        this.loading = false;
        await this.presentToast(err?.error?.error || 'Unable to reset password.', 'danger');
      },
    });
  }

  back(): void {
    void this.router.navigateByUrl('/login');
  }

  private async presentToast(message: string, color: 'success' | 'danger' = 'success'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2400,
      position: 'top',
      color,
    });
    await toast.present();
  }
}


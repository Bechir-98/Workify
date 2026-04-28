import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-password-reset',
  templateUrl: './password-reset.page.html',
  styleUrls: ['./password-reset.page.scss'],
  standalone: false,
})
export class PasswordResetPage {
  email = '';
  loading = false;
  resetToken: string | null = null;

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
    private readonly toastController: ToastController,
  ) {}

  submit(): void {
    if (!this.email.trim() || this.loading) {
      return;
    }

    this.loading = true;
    this.resetToken = null;

    this.http.post<any>(`${environment.apiUrl}/auth/password-reset/request`, { email: this.email.trim() }).subscribe({
      next: async (res) => {
        this.loading = false;
        this.resetToken = res?.reset_token || null;
        await this.presentToast(res?.message || 'Request submitted.');
      },
      error: async (err) => {
        this.loading = false;
        await this.presentToast(err?.error?.error || 'Unable to request reset.', 'danger');
      },
    });
  }

  goToConfirm(): void {
    if (!this.resetToken) return;
    void this.router.navigateByUrl(`/password-reset/confirm?token=${encodeURIComponent(this.resetToken)}`);
  }

  backToLogin(): void {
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


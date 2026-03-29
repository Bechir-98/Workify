import { Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { User } from '../../../models/user.model';
import { AuthService } from '../../../services/api/auth/auth.service';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage {
  user: User = { email: '', password: '', role: 'freelancer' };
  showPassword = false;
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastController: ToastController
  ) {}

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onLogin() {
    if (!this.user.email || !this.user.password) {
      this.presentToast('Please fill in both fields.', 'warning');
      return;
    }

    this.loading = true;

    this.authService.login(this.user).subscribe({
      next: async (res: any) => {
        this.loading = false;
        console.log('✅ Login successful:', res);

        // save JWT and user info
        if (res.access_token) {
          localStorage.setItem('token', res.access_token);
        }
        if (res.user && res.user.id) {
          localStorage.setItem('userId', res.user.id);
          localStorage.setItem('userEmail', res.user.email || '');
          localStorage.setItem('userRole', res.user.role || '');
        }

        await this.presentToast('Login successful!', 'success');

        // Navigate to home (role-based dashboard)
        this.router.navigate(['/home']);
      },
      error: async (err: HttpErrorResponse) => {
        this.loading = false;
        console.error('❌ Login failed:', err);

        const message =
          err.error?.error || 'Invalid email or password. Please try again.';
        await this.presentToast(message, 'danger');
      },
    });
  }

  async presentToast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      position: 'bottom',
      color,
    });
    await toast.present();
  }

  // 📄 Navigate to sign-up
  signup() {
    this.router.navigate(['/register']);
  }
}

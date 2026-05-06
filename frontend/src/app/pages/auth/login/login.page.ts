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
  rememberMe = false;
  focusedField: string | null = null;
  loginError = '';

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

        if (res.access_token) {
          console.log('🎯 Login response has access_token, storing...');
          this.authService.setToken(res.access_token);
          const user = res.user;
          localStorage.setItem('userId', user?.id || '');
          localStorage.setItem('userRole', user?.role || 'freelancer');
          localStorage.setItem('userName', `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || user?.email || '');
          localStorage.setItem('userEmail', user?.email || '');
          console.log('✅ User data stored in localStorage');
        } else {
          console.warn('⚠️ Login response missing access_token:', res);
        }

        await this.presentToast('Login successful!', 'success');

        const role = localStorage.getItem('userRole');
        this.router.navigateByUrl(role === 'admin' ? '/admin' : '/home');
      },
      error: async (err: HttpErrorResponse) => {
        this.loading = false;
        console.error('❌ Login failed:', err);

        const message =
          err.error?.error || 'Invalid email or password. Please try again.';
        this.loginError = message;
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

  forgotPassword() {
    this.router.navigate(['/password-reset']);
  }
}

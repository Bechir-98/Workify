import { Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../../services/api/auth/auth.service';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: false,
})
export class RegisterPage {
  user: User = { email: '', password: '', role: 'freelancer' };
  selectedRole: User['role'] = 'freelancer';
  showPassword = false;
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastController: ToastController
  ) {}

  selectRole(role: User['role']) {
    this.selectedRole = role;
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onRegister() {
    if (!this.user.email || !this.user.password) {
      this.presentToast('Please fill in both fields.', 'warning');
      return;
    }

    this.loading = true;

    // You can optionally send the selected role along with user data
    const payload: User = {
      ...this.user,
      role: this.selectedRole,
    };

    this.authService.register(payload).subscribe({
      next: async (res: any) => {
        this.loading = false;
        console.log('✅ Registration successful:', res);

        if (res.access_token) {
          localStorage.setItem('token', res.access_token);
        }
        if (res.user && res.user.id) {
          localStorage.setItem('userId', res.user.id);
          localStorage.setItem('userEmail', res.user.email || '');
          localStorage.setItem('userRole', res.user.role || '');
        }

        await this.presentToast('Account created successfully!', 'success');
        const redirectPath =
          payload.role === 'freelancer' ? '/profile-setup' : '/home';
        this.router.navigate([redirectPath]);
      },
      error: async (err: HttpErrorResponse) => {
        this.loading = false;
        console.error('❌ Registration failed:', err);

        const message =
          err.error?.error ||
          'Registration failed. Please try again later.';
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
}

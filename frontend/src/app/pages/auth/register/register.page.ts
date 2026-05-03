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
  adminInviteCode = '';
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
      admin_code: this.selectedRole === 'admin' ? this.adminInviteCode : undefined,
    };

    this.authService.register(payload).subscribe({
      next: async (res: any) => {
        this.loading = false;
        console.log('✅ Registration successful:', res);

        // If backend returns token and user
        if (res.access_token) {
          this.authService.setToken(res.access_token);
          const user = res.user;
          localStorage.setItem('userId', user?.id || '');
          localStorage.setItem('userRole', user?.role || payload.role);
          localStorage.setItem('userName', `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || user?.email || '');
          localStorage.setItem('userEmail', user?.email || '');
        }

        await this.presentToast('Account created successfully!', 'success');
        this.router.navigateByUrl(this.authService.getPostRegistrationRoute(payload.role));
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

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
  user: User = { email: '', password: '', role: 'freelancer', first_name: '', last_name: '' };
  selectedRole: User['role'] = 'freelancer';
  adminInviteCode = '';
  showPassword = false;
  loading = false;
  
  // New UI properties
  focusedField: string | null = null;
  emailError = false;
  acceptTerms = false;
  passwordStrength = 0;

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

  validateEmail() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    this.emailError = !!this.user.email && !emailRegex.test(this.user.email);
  }

  updatePasswordStrength() {
    const password = this.user.password || '';
    let strength = 0;

    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    this.passwordStrength = Math.min(strength, 4);
  }

  getPasswordStrengthLabel(): string {
    if (this.passwordStrength === 0) return '';
    if (this.passwordStrength === 1) return 'weak';
    if (this.passwordStrength === 2) return 'medium';
    if (this.passwordStrength === 3) return 'strong';
    return 'excellent';
  }

  getPasswordStrengthText(): string {
    if (this.passwordStrength === 0) return '';
    if (this.passwordStrength === 1) return 'Weak';
    if (this.passwordStrength === 2) return 'Fair';
    if (this.passwordStrength === 3) return 'Good';
    return 'Strong';
  }

  goToLogin() {
    this.router.navigateByUrl('/login');
  }

  onRegister() {
    if (!this.user.email || !this.user.password || !this.user.first_name || !this.user.last_name) {
      this.presentToast('Please fill in all fields.', 'warning');
      return;
    }

    if (this.emailError) {
      this.presentToast('Please enter a valid email address.', 'warning');
      return;
    }

    if (!this.acceptTerms) {
      this.presentToast('Please accept the Terms and Privacy Policy.', 'warning');
      return;
    }

    if (this.selectedRole === 'admin' && !this.adminInviteCode) {
      this.presentToast('Please enter your admin invite code.', 'warning');
      return;
    }

    this.loading = true;

    const payload: User = {
      ...this.user,
      role: this.selectedRole,
      admin_code: this.selectedRole === 'admin' ? this.adminInviteCode : undefined,
    };

    this.authService.register(payload).subscribe({
      next: async (res: any) => {
        this.loading = false;
        console.log('✅ Registration successful:', res);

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
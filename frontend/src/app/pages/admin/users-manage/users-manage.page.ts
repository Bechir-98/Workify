import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { AuthService } from '../../../services/api/auth/auth.service';
import { AdminUserItem, AdminUsersService } from '../../../services/api/admin/admin-users.service';

@Component({
  selector: 'app-admin-users-manage',
  templateUrl: './users-manage.page.html',
  styleUrls: ['./users-manage.page.scss'],
  standalone: false,
})
export class AdminUsersManagePage implements OnInit {
  loading = true;
  error: string | null = null;
  q = '';
  users: AdminUserItem[] = [];
  processingId: string | null = null;

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly adminUsersService: AdminUsersService,
    private readonly alertController: AlertController,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = null;
    this.adminUsersService.list(this.q, 50).subscribe({
      next: (res) => {
        this.users = res.users || [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load users:', err);
        this.error = 'Unable to load users.';
        this.loading = false;
      },
    });
  }

  goBack(): void {
    void this.router.navigateByUrl('/admin');
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigateByUrl('/login');
  }

  async edit(user: AdminUserItem): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Update user',
      message: user.email,
      inputs: [
        { name: 'role', type: 'text', value: user.role, placeholder: 'freelancer | client | admin' },
        { name: 'status', type: 'text', value: user.status, placeholder: 'pending | active | blocked' },
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Save',
          handler: (data) => {
            const role = (data?.role || '').trim();
            const status = (data?.status || '').trim();
            this.update(user, role as any, status as any);
          },
        },
      ],
    });
    await alert.present();
  }

  private update(user: AdminUserItem, role?: AdminUserItem['role'], status?: AdminUserItem['status']): void {
    if (this.processingId) return;
    this.processingId = user.id;
    this.adminUsersService.update(user.id, { role, status }).subscribe({
      next: async () => {
        this.processingId = null;
        await this.presentToast('User updated.');
        this.load();
      },
      error: async (err) => {
        this.processingId = null;
        await this.presentToast(err?.error?.error || 'Unable to update user.', 'danger');
      },
    });
  }

  trackById(_: number, user: AdminUserItem): string {
    return user.id;
  }

  private async presentToast(message: string, color: 'success' | 'danger' = 'success'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2200,
      position: 'top',
      color,
    });
    await toast.present();
  }
}


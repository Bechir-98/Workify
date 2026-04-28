import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { AuthService } from '../../../services/api/auth/auth.service';
import { AdminWithdrawalItem, AdminWithdrawalsService } from '../../../services/api/admin/admin-withdrawals.service';

@Component({
  selector: 'app-admin-withdrawals',
  templateUrl: './withdrawals.page.html',
  styleUrls: ['./withdrawals.page.scss'],
  standalone: false,
})
export class AdminWithdrawalsPage implements OnInit {
  loading = true;
  error: string | null = null;
  withdrawals: AdminWithdrawalItem[] = [];
  processingId: string | null = null;

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly adminWithdrawalsService: AdminWithdrawalsService,
    private readonly alertController: AlertController,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = null;
    this.adminWithdrawalsService.list('requested', 50).subscribe({
      next: (res) => {
        this.withdrawals = res.withdrawals || [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load withdrawals:', err);
        this.error = 'Unable to load withdrawals.';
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

  approve(item: AdminWithdrawalItem): void {
    this.review(item, 'approved');
  }

  async reject(item: AdminWithdrawalItem): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Reject withdrawal',
      inputs: [{ name: 'notes', type: 'textarea', placeholder: 'Reason (optional)' }],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Reject', role: 'destructive', handler: (data) => this.review(item, 'rejected', data?.notes || '') },
      ],
    });
    await alert.present();
  }

  private review(item: AdminWithdrawalItem, status: 'approved' | 'rejected', notes?: string): void {
    if (this.processingId) return;
    this.processingId = item.id;
    this.adminWithdrawalsService.review(item.id, { status, notes }).subscribe({
      next: async () => {
        this.withdrawals = this.withdrawals.filter((w) => w.id !== item.id);
        this.processingId = null;
        await this.presentToast(`Withdrawal ${status}.`);
      },
      error: async (err) => {
        console.error('Review failed:', err);
        this.processingId = null;
        await this.presentToast('Unable to update withdrawal.', 'danger');
      },
    });
  }

  trackById(_: number, item: AdminWithdrawalItem): string {
    return item.id;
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


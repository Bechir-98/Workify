import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../../services/api/auth/auth.service';
import { PayoutsService, WithdrawalItem } from '../../../services/api/payouts/payouts.service';

@Component({
  selector: 'app-withdrawals',
  templateUrl: './withdrawals.page.html',
  styleUrls: ['./withdrawals.page.scss'],
  standalone: false,
})
export class WithdrawalsPage implements OnInit {
  loading = true;
  error: string | null = null;
  balance = 0;
  withdrawals: WithdrawalItem[] = [];
  transactions: any[] = [];
  amount: number | null = null;
  requesting = false;

  constructor(
    private readonly payoutsService: PayoutsService,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.loading = true;
    this.error = null;
    this.payoutsService.getBalance().subscribe({
      next: (res) => {
        this.balance = Number(res.balance || 0);
        this.payoutsService.getMyWithdrawals().subscribe({
          next: (resp) => {
            this.withdrawals = resp.withdrawals || [];
            this.loading = false;
          },
          error: () => {
            this.loading = false;
          },
        });
      },
      error: (err) => {
        this.error = err?.error?.error || 'Unable to load balance.';
        this.loading = false;
      },
    });
  }

  trackByWithdrawal(_: number, wd: any): string {
    return wd.id || _.toString();
  }

  requestWithdrawal(): void {
    const amount = Number(this.amount || 0);
    if (!amount || amount <= 0 || this.requesting) return;
    if (amount > this.balance) {
      void this.presentToast('Amount exceeds your available balance.', 'danger');
      return;
    }

    this.requesting = true;
    this.payoutsService.requestWithdrawal(amount).subscribe({
      next: async () => {
        this.requesting = false;
        this.amount = null;
        await this.presentToast('Withdrawal requested.');
        this.refresh();
      },
      error: async (err) => {
        this.requesting = false;
        await this.presentToast(err?.error?.error || 'Unable to request withdrawal.', 'danger');
      },
    });
  }

  formatDate(isoString: string | null | undefined): string {
    if (!isoString) return 'Unknown date';
    return new Date(isoString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  logout(): void {
    this.authService.logout();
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


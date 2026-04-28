import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../../services/api/auth/auth.service';
import { AdminReportItem, AdminReportsService } from '../../../services/api/admin/admin-reports.service';

@Component({
  selector: 'app-admin-reports',
  templateUrl: './reports.page.html',
  styleUrls: ['./reports.page.scss'],
  standalone: false,
})
export class AdminReportsPage implements OnInit {
  loading = true;
  error: string | null = null;
  reports: AdminReportItem[] = [];
  processingId: string | null = null;

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly adminReportsService: AdminReportsService,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.loading = true;
    this.error = null;
    this.adminReportsService.list('open', 50).subscribe({
      next: (response) => {
        this.reports = response.reports || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load reports:', error);
        this.error = 'Unable to load reports right now.';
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

  resolve(report: AdminReportItem): void {
    if (this.processingId) {
      return;
    }

    this.processingId = report.id;
    this.adminReportsService.resolve(report.id).subscribe({
      next: async () => {
        this.reports = this.reports.filter((item) => item.id !== report.id);
        this.processingId = null;
        await this.presentToast('Report resolved.');
      },
      error: async (error) => {
        console.error('Failed to resolve report:', error);
        this.processingId = null;
        await this.presentToast('Unable to resolve report right now.', 'danger');
      },
    });
  }

  trackByReport(_: number, report: AdminReportItem): string {
    return report.id;
  }

  formatWhen(report: AdminReportItem): string {
    if (!report.created_at) {
      return 'Unknown time';
    }
    try {
      return new Date(report.created_at).toLocaleString();
    } catch {
      return 'Unknown time';
    }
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


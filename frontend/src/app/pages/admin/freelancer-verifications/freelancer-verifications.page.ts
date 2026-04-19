import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import {
  AdminVerificationRequest,
  AdminVerificationService,
} from '../../../services/api/admin/admin-verification.service';
import { AuthService } from '../../../services/api/auth/auth.service';
import { resolveAssetUrl } from '../../../utils/media-url.util';

@Component({
  selector: 'app-freelancer-verifications',
  templateUrl: './freelancer-verifications.page.html',
  styleUrls: ['./freelancer-verifications.page.scss'],
  standalone: false,
})
export class FreelancerVerificationsPage implements OnInit {
  loading = true;
  error: string | null = null;
  processingId: string | null = null;
  requests: AdminVerificationRequest[] = [];
  protected readonly resolveAssetUrl = resolveAssetUrl;

  constructor(
    private readonly adminVerificationService: AdminVerificationService,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly alertController: AlertController,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(event?: CustomEvent): void {
    this.loading = true;
    this.error = null;

    this.adminVerificationService.getRequests('pending').subscribe({
      next: (response) => {
        this.requests = response.requests || [];
        this.loading = false;
        this.completeRefresh(event);
      },
      error: (error) => {
        console.error('Failed to load freelancer verification queue:', error);
        this.error = 'Unable to load pending freelancer requests.';
        this.loading = false;
        this.completeRefresh(event);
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

  approveRequest(request: AdminVerificationRequest): void {
    this.reviewRequest(request, 'approved');
  }

  async rejectRequest(request: AdminVerificationRequest): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Reject freelancer',
      message: `Add an optional note for ${request.freelancer.full_name}.`,
      inputs: [
        {
          name: 'notes',
          type: 'textarea',
          placeholder: 'Missing profile information, unclear identity, etc.',
        },
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Reject',
          role: 'destructive',
          handler: (data) => {
            this.reviewRequest(request, 'rejected', data?.notes || '');
          },
        },
      ],
    });

    await alert.present();
  }

  getLocationLabel(request: AdminVerificationRequest): string {
    const location = request.freelancer.location;
    if (!location) {
      return 'Location not added';
    }

    if (typeof location === 'string') {
      return location;
    }

    return location.name || location.label || location.country || 'Location not added';
  }

  getRequestedAtLabel(request: AdminVerificationRequest): string {
    if (!request.requested_at) {
      return 'Unknown';
    }

    return new Date(request.requested_at).toLocaleString();
  }

  trackByRequest(_: number, request: AdminVerificationRequest): string {
    return request.id;
  }

  private reviewRequest(
    request: AdminVerificationRequest,
    status: 'approved' | 'rejected',
    notes?: string,
  ): void {
    if (this.processingId) {
      return;
    }

    this.processingId = request.id;
    this.adminVerificationService.reviewRequest(request.id, status, notes).subscribe({
      next: async () => {
        this.requests = this.requests.filter((item) => item.id !== request.id);
        this.processingId = null;
        await this.presentToast(`Freelancer ${status}.`);
      },
      error: async (error) => {
        console.error(`Failed to ${status} freelancer:`, error);
        this.processingId = null;
        await this.presentToast(`Unable to ${status} freelancer right now.`, 'danger');
      },
    });
  }

  private completeRefresh(event?: CustomEvent): void {
    const refresher = event?.target as { complete?: () => void } | null;
    refresher?.complete?.();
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

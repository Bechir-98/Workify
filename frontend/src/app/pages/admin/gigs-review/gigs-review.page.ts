import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/api/auth/auth.service';
import { AdminGigsService, AdminGigItem } from '../../../services/api/admin/admin-gigs.service';

interface ReviewGig {
  id: string;
  title: string;
  description: string;
  price: string;
  author: string;
  authorInitials: string;
  category: string;
  status: string;
  views: number;
  orders: number;
}

@Component({
  selector: 'app-admin-gigs-review',
  templateUrl: './gigs-review.page.html',
  styleUrls: ['./gigs-review.page.scss'],
  standalone: false,
})
export class AdminGigsReviewPage implements OnInit {
  gigs: ReviewGig[] = [];
  loading = true;
  error: string | null = null;
  pendingCount = 0;
  processingId: string | null = null;

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly adminGigsService: AdminGigsService,
    private readonly alertController: AlertController,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.loadGigs();
  }

  loadGigs(): void {
    this.loading = true;
    this.error = null;

    this.adminGigsService.getGigs('pending').subscribe({
      next: (response) => {
        this.gigs = (response.gigs || []).map((gig) => this.mapGig(gig));
        this.pendingCount = this.gigs.length;
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load gig review queue:', error);
        this.error = 'Unable to load gigs awaiting moderation.';
        this.loading = false;
      },
    });
  }

  goBack(): void {
    this.router.navigateByUrl('/admin');
  }

  logout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/login');
  }

  approve(gig: ReviewGig): void {
    this.reviewGig(gig, 'active');
  }

  async reject(gig: ReviewGig): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Remove gig',
      message: `Delete ${gig.title} from the marketplace?`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => this.reviewGig(gig, 'deleted'),
        },
      ],
    });

    await alert.present();
  }

  trackByGig(_: number, gig: ReviewGig): string {
    return gig.id;
  }

  private reviewGig(gig: ReviewGig, status: 'active' | 'deleted'): void {
    if (this.processingId) {
      return;
    }

    this.processingId = gig.id;
    this.adminGigsService.reviewGig(gig.id, status).subscribe({
      next: async () => {
        this.gigs = this.gigs.filter((item) => item.id !== gig.id);
        this.pendingCount = this.gigs.length;
        this.processingId = null;
        await this.presentToast(`Gig ${status === 'active' ? 'approved' : 'removed'}.`);
      },
      error: async (error) => {
        console.error(`Failed to update gig:`, error);
        this.processingId = null;
        await this.presentToast('Unable to update gig right now.', 'danger');
      },
    });
  }

  private mapGig(gig: AdminGigItem): ReviewGig {
    const author = gig.freelancer?.name || 'Freelancer';
    const initials = author
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'F';

    return {
      id: gig.id,
      title: gig.title,
      description: gig.description || '',
      price: `$${Number(gig.price || 0).toFixed(0)}`,
      author,
      authorInitials: initials,
      category: gig.category || 'General',
      status: gig.status || 'active',
      views: gig.views || 0,
      orders: gig.orders || 0,
    };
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

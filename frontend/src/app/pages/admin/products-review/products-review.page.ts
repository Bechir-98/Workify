import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/api/auth/auth.service';
import {
  AdminProductItem,
} from '../../../services/api/admin/admin-products.service';
import { AdminProductsService } from '../../../services/api/admin/admin-products.service';

interface ReviewProduct {
  id: string;
  title: string;
  price: string;
  author: string;
  authorInitials: string;
  badge: string;
  badgeTone: 'blue' | 'amber';
  metaOneLabel: string;
  metaOneValue: string;
  metaTwoLabel: string;
  metaTwoValue: string;
  metaThreeLabel: string;
  metaThreeValue: string;
  metaFourLabel: string;
  metaFourValue: string;
  icon: string;
}

@Component({
  selector: 'app-admin-products-review',
  templateUrl: './products-review.page.html',
  styleUrls: ['./products-review.page.scss'],
  standalone: false,
})
export class AdminProductsReviewPage implements OnInit {
  products: ReviewProduct[] = [];
  loading = true;
  error: string | null = null;
  pendingCount = 0;
  processingId: string | null = null;

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly adminProductsService: AdminProductsService,
    private readonly alertController: AlertController,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadSummary();
  }

  loadProducts(): void {
    this.loading = true;
    this.error = null;

    this.adminProductsService.getPending().subscribe({
      next: (response) => {
        this.products = (response.products || []).map((product) => this.mapProduct(product));
        this.pendingCount = this.products.length;
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load pending products:', error);
        this.error = 'Unable to load products awaiting review.';
        this.loading = false;
      },
    });
  }

  loadSummary(): void {
    this.adminProductsService.getSummary().subscribe({
      next: (summary) => {
        this.pendingCount = summary.pending || this.pendingCount;
      },
      error: (error) => {
        console.error('Failed to load product summary:', error);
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

  approve(product: ReviewProduct): void {
    this.reviewProduct(product, 'approved');
  }

  async reject(product: ReviewProduct): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Reject product',
      message: `Add a short note for ${product.title}.`,
      inputs: [
        {
          name: 'notes',
          type: 'textarea',
          placeholder: 'Missing preview, broken download, unclear license, etc.',
        },
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Reject',
          role: 'destructive',
          handler: (data) => this.reviewProduct(product, 'rejected', data?.notes || ''),
        },
      ],
    });

    await alert.present();
  }

  trackByProduct(_: number, product: ReviewProduct): string {
    return product.id;
  }

  private reviewProduct(product: ReviewProduct, status: 'approved' | 'rejected', notes?: string): void {
    if (this.processingId) {
      return;
    }

    this.processingId = product.id;
    this.adminProductsService.reviewProduct(product.id, status, notes).subscribe({
      next: async () => {
        this.products = this.products.filter((item) => item.id !== product.id);
        this.pendingCount = this.products.length;
        this.processingId = null;
        await this.presentToast(`Product ${status}.`);
      },
      error: async (error) => {
        console.error(`Failed to ${status} product:`, error);
        this.processingId = null;
        await this.presentToast(`Unable to ${status} product right now.`, 'danger');
      },
    });
  }

  private mapProduct(product: AdminProductItem): ReviewProduct {
    const sellerName = [product.seller?.first_name, product.seller?.last_name].filter(Boolean).join(' ') || product.seller?.email || 'Seller';
    const initials = sellerName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'S';

    return {
      id: product.id,
      title: product.title,
      price: `$${Number(product.price || 0).toFixed(0)}`,
      author: sellerName.startsWith('@') ? sellerName : `@${sellerName.replace(/\s+/g, '_').toLowerCase()}`,
      authorInitials: initials,
      badge: product.category || 'General',
      badgeTone: product.category?.toLowerCase() === 'design' ? 'amber' : 'blue',
      metaOneLabel: 'Status',
      metaOneValue: product.status || 'pending',
      metaTwoLabel: 'Seller',
      metaTwoValue: sellerName,
      metaThreeLabel: 'Version',
      metaThreeValue: product.version || '1.0.0',
      metaFourLabel: 'License',
      metaFourValue: product.license || 'Standard',
      icon: product.category?.toLowerCase() === 'design' ? 'color-wand-outline' : 'cube-outline',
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

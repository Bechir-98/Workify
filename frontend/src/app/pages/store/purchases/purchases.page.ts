import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/api/auth/auth.service';
import { StoreService } from '../../../services/api/store/store.service';

interface PurchaseItem {
  id: string;
  amount: number;
  status: string;
  license_key?: string | null;
  created_at?: string | null;
  product?: {
    id: string;
    title: string;
    version?: string | null;
    license?: string | null;
    preview_url?: string | null;
    file_url?: string | null;
  } | null;
}

@Component({
  selector: 'app-purchases',
  templateUrl: './purchases.page.html',
  styleUrls: ['./purchases.page.scss'],
  standalone: false,
})
export class PurchasesPage implements OnInit {
  loading = true;
  error: string | null = null;
  purchases: PurchaseItem[] = [];

  constructor(
    private readonly storeService: StoreService,
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.loadPurchases();
  }

  loadPurchases(): void {
    this.loading = true;
    this.error = null;

    this.storeService.getMyPurchases().subscribe({
      next: (response) => {
        this.purchases = response.orders || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load purchases:', error);
        this.error = 'Unable to load your purchases right now.';
        this.loading = false;
      },
    });
  }

  openProduct(item: PurchaseItem): void {
    const target = item.product?.preview_url || item.product?.file_url;
    if (target) {
      window.open(target, '_blank', 'noopener');
    }
  }

  reDownload(item: PurchaseItem): void {
    if (item.product?.file_url) {
      window.open(item.product.file_url, '_blank', 'noopener');
    }
  }

  goToStore(): void {
    void this.router.navigateByUrl('/store');
  }

  goToOffers(): void {
    void this.router.navigateByUrl('/view-offers');
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigateByUrl('/login');
  }

  trackByPurchase(_: number, item: PurchaseItem): string {
    return item.id;
  }
}

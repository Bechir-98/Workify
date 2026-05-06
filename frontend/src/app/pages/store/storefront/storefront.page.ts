import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { AuthService } from '../../../services/api/auth/auth.service';
import { StoreProduct, StoreService } from '../../../services/api/store/store.service';

@Component({
  selector: 'app-storefront',
  templateUrl: './storefront.page.html',
  styleUrls: ['./storefront.page.scss'],
  standalone: false,
})
export class StorefrontPage implements OnInit {
  loading = true;
  error: string | null = null;
  searchQuery = '';
  categories: string[] = ['All'];
  selectedCategory = 'All';
  products: StoreProduct[] = [];

  constructor(
    private readonly storeService: StoreService,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly alertController: AlertController,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.error = null;

    this.storeService.getProducts().subscribe({
      next: (response) => {
        this.products = response.products || [];
        this.categories = ['All', ...Array.from(new Set(this.products.map((product) => product.category).filter(Boolean)))];
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load store products:', error);
        this.error = 'Unable to load digital products right now.';
        this.loading = false;
      },
    });
  }

  onSearchChange(value: string): void {
    this.searchQuery = value || '';
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
  }

  get filteredProducts(): StoreProduct[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.products.filter((product) => {
      const matchesCategory = this.selectedCategory === 'All' || product.category === this.selectedCategory;
      const matchesSearch = !query || [product.title, product.description, product.category]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });
  }

  async openPreview(product: StoreProduct): Promise<void> {
    const target = product.preview_url || product.file_url;
    if (target) {
      window.open(target, '_blank', 'noopener');
    } else {
      await this.presentToast('No preview available for this product.', 'danger');
    }
  }

  openDownload(product: StoreProduct): void {
    if (product.file_url) {
      window.open(product.file_url, '_blank', 'noopener');
    }
  }

  async buyProduct(product: StoreProduct): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Confirm purchase',
      message: `Buy ${product.title} for $${product.price}? A license key will be generated after purchase.`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Buy now',
          handler: () => {
            this.confirmPurchase(product);
          },
        },
      ],
    });

    await alert.present();
  }

  private confirmPurchase(product: StoreProduct): void {
    this.storeService.buyProduct(product.id).subscribe({
      next: async (response) => {
        await this.presentToast('Purchase completed.');
        if (response?.order?.product?.file_url) {
          window.open(response.order.product.file_url, '_blank', 'noopener');
        } else if (product.file_url) {
          window.open(product.file_url, '_blank', 'noopener');
        }
      },
      error: async (error) => {
        console.error('Purchase failed:', error);
        await this.presentToast(error?.error?.error || 'Unable to complete purchase.', 'danger');
      },
    });
  }

  goToOffers(): void {
    void this.router.navigateByUrl('/view-offers');
  }

  goToPurchases(): void {
    void this.router.navigateByUrl('/purchases');
  }

  goToSubmitProduct(): void {
    void this.router.navigateByUrl('/submit-product');
  }

  goToMyProducts(): void {
    void this.router.navigateByUrl('/my-products');
  }

  goHome(): void {
    void this.router.navigateByUrl('/home');
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigateByUrl('/login');
  }

  trackByProduct(_: number, product: StoreProduct): string {
    return product.id;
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

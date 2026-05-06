import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../../services/api/auth/auth.service';
import { StoreProduct, StoreService } from '../../../services/api/store/store.service';

@Component({
  selector: 'app-my-products',
  templateUrl: './my-products.page.html',
  styleUrls: ['./my-products.page.scss'],
  standalone: false,
})
export class MyProductsPage implements OnInit {
  loading = true;
  error: string | null = null;
  products: StoreProduct[] = [];

  constructor(
    private readonly storeService: StoreService,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.error = null;

    this.storeService.getMyProducts().subscribe({
      next: (response) => {
        this.products = response.products || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load my products:', error);
        this.error = 'Unable to load your submissions right now.';
        this.loading = false;
      },
    });
  }

  async openPreview(product: StoreProduct): Promise<void> {
    if (product.preview_url) {
      window.open(product.preview_url, '_blank', 'noopener');
    } else {
      await this.presentToast('No preview link available.', 'danger');
    }
  }

  async openFile(product: StoreProduct): Promise<void> {
    if (product.file_url) {
      window.open(product.file_url, '_blank', 'noopener');
    } else {
      await this.presentToast('No file available.', 'danger');
    }
  }

  submitProduct(): void {
    void this.router.navigateByUrl('/submit-product');
  }

  editProduct(product: StoreProduct): void {
    void this.router.navigateByUrl(`/submit-product?productId=${encodeURIComponent(product.id)}`);
  }

  goToStore(): void {
    void this.router.navigateByUrl('/store');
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

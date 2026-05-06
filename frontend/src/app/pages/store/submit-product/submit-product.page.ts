import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController, ActionSheetController } from '@ionic/angular';
import { StoreService } from '../../../services/api/store/store.service';
import { StoreProduct } from '../../../services/api/store/store.service';
import { NativeFileSourceService } from '../../../services/device/native-file-source.service';
import { FileUploadService } from '../../../services/api/upload/file-upload.service';

@Component({
  selector: 'app-submit-product',
  templateUrl: './submit-product.page.html',
  styleUrls: ['./submit-product.page.scss'],
  standalone: false,
})
export class SubmitProductPage {
  isSubmitting = false;
  isUploading = false;
  private editingProductId: string | null = null;

  product = {
    title: '',
    description: '',
    price: 19,
    category: 'General',
    version: '1.0.0',
    license: 'Standard',
    preview_url: '',
    thumbnail_url: '',
    file_url: '',
  };

  constructor(
    private readonly storeService: StoreService,
    private readonly router: Router,
    private readonly toastController: ToastController,
    private readonly actionSheetController: ActionSheetController,
    private readonly nativeFileSourceService: NativeFileSourceService,
    private readonly fileUploadService: FileUploadService,
  ) {}

  ionViewWillEnter(): void {
    // edit flow: /submit-product?productId=...
    const url = new URL(window.location.href);
    const productId = url.searchParams.get('productId');
    if (!productId) {
      this.editingProductId = null;
      return;
    }

    this.editingProductId = productId;
    this.storeService.getMyProducts(200).subscribe({
      next: (response) => {
        const product = (response.products || []).find((p) => p.id === productId) as StoreProduct | undefined;
        if (!product) {
          return;
        }
        this.product = {
          title: product.title || '',
          description: product.description || '',
          price: Number(product.price || 0) || 19,
          category: product.category || 'General',
          version: product.version || '1.0.0',
          license: product.license || 'Standard',
          preview_url: product.preview_url || '',
          thumbnail_url: product.thumbnail_url || '',
          file_url: product.file_url || '',
        };
      },
      error: () => {
        // ignore, page still usable for create
      },
    });
  }

  async selectImage(): Promise<void> {
    const sheet = await this.actionSheetController.create({
      header: 'Upload Product Thumbnail',
      buttons: [
        {
          text: 'Take Photo',
          icon: 'camera',
          handler: () => {
            void this.uploadFromSource('camera');
          },
        },
        {
          text: 'Choose from Gallery',
          icon: 'image',
          handler: () => {
            void this.uploadFromSource('gallery');
          },
        },
        {
          text: 'Cancel',
          icon: 'close',
          role: 'cancel',
        },
      ],
    });
    await sheet.present();
  }

  private async uploadFromSource(source: 'camera' | 'gallery'): Promise<void> {
    try {
      const result = await this.nativeFileSourceService.pickPhoto();
      if (!result) return;

      this.isUploading = true;
      this.fileUploadService.uploadPortfolioImage(result.file).subscribe({
        next: (res: any) => {
          this.product.thumbnail_url = res.url;
          this.isUploading = false;
        },
        error: async () => {
          this.isUploading = false;
          await this.presentToast('Failed to upload image.', 'danger');
        }
      });
    } catch (e) {
      await this.presentToast('Error picking image.', 'danger');
    }
  }

  async submit(): Promise<void> {
    const title = this.product.title.trim();
    if (!title) {
      await this.presentToast('Title is required.', 'warning');
      return;
    }

    const price = Number(this.product.price);
    if (!Number.isFinite(price) || price <= 0) {
      await this.presentToast('Price must be greater than 0.', 'warning');
      return;
    }

    this.isSubmitting = true;

    const payload = {
      title,
      description: this.product.description?.trim() || '',
      price,
      category: this.product.category?.trim() || 'General',
      version: this.product.version?.trim() || '1.0.0',
      license: this.product.license?.trim() || 'Standard',
      preview_url: this.product.preview_url?.trim() || null,
      thumbnail_url: this.product.thumbnail_url?.trim() || null,
      file_url: this.product.file_url?.trim() || null,
    };

    const request$ = this.editingProductId
      ? this.storeService.updateProduct(this.editingProductId, payload)
      : this.storeService.createProduct(payload);

    request$.subscribe({
      next: async () => {
        this.isSubmitting = false;
        await this.presentToast(this.editingProductId ? 'Product resubmitted for review.' : 'Product submitted for review.', 'success');
        await this.router.navigateByUrl('/my-products');
      },
      error: async (error) => {
        this.isSubmitting = false;
        await this.presentToast(error?.error?.error || 'Unable to submit product.', 'danger');
      },
    });
  }

  cancel(): void {
    void this.router.navigateByUrl('/store');
  }

  private async presentToast(message: string, color: 'success' | 'warning' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2400,
      position: 'top',
      color,
    });
    await toast.present();
  }
}

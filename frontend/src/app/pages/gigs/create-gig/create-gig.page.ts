import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController, ActionSheetController } from '@ionic/angular';
import { GigService } from '../../../services/api/gig/gig.service';
import { NativeFileSourceService } from '../../../services/device/native-file-source.service';
import { FileUploadService } from '../../../services/api/upload/file-upload.service';
import { resolveAssetUrl } from '../../../utils/media-url.util';

@Component({
  selector: 'app-create-gig',
  templateUrl: './create-gig.page.html',
  styleUrls: ['./create-gig.page.scss'],
  standalone: false,
})
export class CreateGigPage {
  categories: string[] = ['Design', 'Writing', 'Development', 'Marketing', 'AI', 'Video', 'Music', 'Photography', 'Translation', 'Consulting'];
  isSaving = false;
  tagsInput = '';

  getTags(): string[] {
    return this.tagsInput
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);
  }

  gig = {
    title: '',
    description: '',
    category: 'Development',
    price: 50,
    location: 'Remote',
    delivery: '3 days',
    image: '',
    detailed_description: '',
  };

  constructor(
    private gigService: GigService,
    private router: Router,
    private toastController: ToastController,
    private nativeFileSourceService: NativeFileSourceService,
    private fileUploadService: FileUploadService,
    private actionSheetController: ActionSheetController
  ) {}

  resolveAssetUrl(url: string): string {
    return resolveAssetUrl(url);
  }

  async selectImage() {
    const sheet = await this.actionSheetController.create({
      header: 'Upload Gig Photo',
      buttons: [
        {
          text: 'Take Photo',
          icon: 'camera',
          handler: () => {
            this.uploadFromSource('camera');
          },
        },
        {
          text: 'Choose from Gallery',
          icon: 'image',
          handler: () => {
            this.uploadFromSource('gallery');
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

  private async uploadFromSource(source: 'camera' | 'gallery') {
    try {
      // source is currently unused by pickPhoto as it uses system picker
      const result = await this.nativeFileSourceService.pickPhoto();
      if (!result) return;

      this.isSaving = true;
      
      this.fileUploadService.uploadPortfolioImage(result.file).subscribe({
        next: (res: any) => {
          this.gig.image = res.url;
          this.isSaving = false;
        },
        error: async (err: any) => {
          this.isSaving = false;
          await this.presentToast('Failed to upload image.', 'danger');
        }
      });
    } catch (e) {
      await this.presentToast('Error picking image.', 'danger');
    }
  }

  async createGig() {
    if (!this.gig.title.trim() || !this.gig.description.trim()) {
      await this.presentToast('Title and description are required.', 'warning');
      return;
    }

    this.isSaving = true;

    const payload = {
      ...this.gig,
      price: Number(this.gig.price),
      tags: this.tagsInput
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean),
    };

    this.gigService.createGig(payload).subscribe({
      next: async (response) => {
        this.isSaving = false;
        await this.presentToast('Gig created successfully.', 'success');
        const createdId = response?.gig?.id;
        if (createdId) {
          this.router.navigate(['/gig-detail', createdId]);
        } else {
          this.router.navigate(['/my-gigs']);
        }
      },
      error: async (error) => {
        this.isSaving = false;
        await this.presentToast(error.error?.error || 'Failed to create gig.', 'danger');
      },
    });
  }

  cancel() {
    this.router.navigate(['/my-gigs']);
  }

  async presentToast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastController.create({
      message,
      duration: 2200,
      position: 'bottom',
      color,
    });
    await toast.present();
  }
}

import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { GigService } from '../../../services/api/gig/gig.service';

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
    private toastController: ToastController
  ) {}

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

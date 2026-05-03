import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import {
  AdminCategory,
  AdminReferenceDataService,
  AdminTag,
} from '../../../services/api/admin/admin-reference-data.service';

@Component({
  selector: 'app-reference-data',
  templateUrl: './reference-data.page.html',
  styleUrls: ['./reference-data.page.scss'],
  standalone: false,
})
export class ReferenceDataPage implements OnInit {
  loading = true;
  categories: AdminCategory[] = [];
  tags: AdminTag[] = [];

  categoryForm = {
    id: '',
    label: '',
  };

  tagForm = {
    name: '',
    categories: '',
  };

  constructor(
    private readonly referenceDataService: AdminReferenceDataService,
    private readonly router: Router,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.referenceDataService.getAll().subscribe({
      next: (response) => {
        this.categories = response.categories || [];
        this.tags = response.tags || [];
        this.loading = false;
      },
      error: async () => {
        this.loading = false;
        await this.presentToast('Unable to load reference data.', 'danger');
      },
    });
  }

  saveCategory(): void {
    const label = this.categoryForm.label.trim();
    const id = (this.categoryForm.id || label).trim();
    this.referenceDataService.saveCategory({ id, label }).subscribe({
      next: async () => {
        this.categoryForm = { id: '', label: '' };
        this.load();
        await this.presentToast('Category saved.');
      },
      error: async (error) => {
        await this.presentToast(error?.error?.error || 'Unable to save category.', 'danger');
      },
    });
  }

  disableCategory(category: AdminCategory): void {
    this.referenceDataService.disableCategory(category.id).subscribe({
      next: async () => {
        this.load();
        await this.presentToast('Category disabled.');
      },
      error: async () => {
        await this.presentToast('Unable to disable category.', 'danger');
      },
    });
  }

  saveTag(): void {
    const name = this.tagForm.name.trim();
    const categories = this.tagForm.categories.split(',').map((item) => item.trim()).filter(Boolean);
    this.referenceDataService.saveTag({ name, categories }).subscribe({
      next: async () => {
        this.tagForm = { name: '', categories: '' };
        this.load();
        await this.presentToast('Tag saved.');
      },
      error: async (error) => {
        await this.presentToast(error?.error?.error || 'Unable to save tag.', 'danger');
      },
    });
  }

  disableTag(tag: AdminTag): void {
    this.referenceDataService.disableTag(tag.name).subscribe({
      next: async () => {
        this.load();
        await this.presentToast('Tag disabled.');
      },
      error: async () => {
        await this.presentToast('Unable to disable tag.', 'danger');
      },
    });
  }

  goBack(): void {
    void this.router.navigateByUrl('/admin');
  }

  trackByCategory(_: number, category: AdminCategory): string {
    return category.id;
  }

  trackByTag(_: number, tag: AdminTag): string {
    return tag.name;
  }

  private async presentToast(message: string, color: 'success' | 'danger' = 'success'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2200,
      position: 'top',
      color,
    });
    await toast.present();
  }
}


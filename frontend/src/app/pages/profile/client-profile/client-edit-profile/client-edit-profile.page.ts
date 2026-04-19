import { Location } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { User } from '../../../../models/user.model';
import { AuthService } from '../../../../services/api/auth/auth.service';
import { FileUploadService } from '../../../../services/api/upload/file-upload.service';
import { UsersService } from '../../../../services/api/users/users.service';
import { NativeFileSourceService } from '../../../../services/device/native-file-source.service';
import { resolveAssetUrl } from '../../../../utils/media-url.util';

interface CompanySizeOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-client-edit-profile',
  templateUrl: './client-edit-profile.page.html',
  styleUrls: ['./client-edit-profile.page.scss'],
  standalone: false,
})
export class ClientEditProfilePage implements OnInit, OnDestroy {
  profileForm: FormGroup;
  loading = true;
  saving = false;
  uploadingLogo = false;
  logoUploadProgress = 0;
  currentUser: User | null = null;
  private uploadProgressSub?: Subscription;

  readonly industries = [
    'Technology',
    'Finance',
    'Marketing',
    'E-commerce',
    'Education',
    'Healthcare',
    'Real Estate',
    'Other',
  ];

  readonly companySizes: CompanySizeOption[] = [
    { label: 'Startup', value: 'startup' },
    { label: 'Small', value: 'small' },
    { label: 'Medium', value: 'medium' },
    { label: 'Enterprise', value: 'enterprise' },
  ];

  protected readonly resolveAssetUrl = resolveAssetUrl;

  constructor(
    private readonly fb: FormBuilder,
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly location: Location,
    private readonly toastController: ToastController,
    private readonly fileUploadService: FileUploadService,
    private readonly nativeFileSourceService: NativeFileSourceService,
  ) {
    this.profileForm = this.fb.group({
      avatar: [''],
      company_name: ['', [Validators.required, Validators.minLength(2)]],
      industry: ['Technology', Validators.required],
      company_size: ['small', Validators.required],
      website_url: ['', Validators.pattern(/^(|[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+.*)$/)],
      bio: ['', [Validators.required, Validators.maxLength(300), Validators.minLength(40)]],
      location: [''],
      public_email: ['', [Validators.required, Validators.email]],
      phone: [''],
    });
  }

  ngOnInit(): void {
    this.uploadProgressSub = this.fileUploadService.getUploadProgress().subscribe((progress) => {
      if (this.uploadingLogo) {
        this.logoUploadProgress = progress.percentage;
      }
    });

    this.loadProfile();
  }

  ngOnDestroy(): void {
    this.uploadProgressSub?.unsubscribe();
  }

  get companyName(): string {
    return this.profileForm.get('company_name')?.value?.trim() || this.currentUser?.email?.split('@')[0] || 'Client';
  }

  get aboutLength(): number {
    return (this.profileForm.get('bio')?.value || '').length;
  }

  get logoUrl(): string | null {
    return this.resolveAssetUrl(this.profileForm.get('avatar')?.value);
  }

  get websiteDisplayValue(): string {
    const raw = this.profileForm.get('website_url')?.value || '';
    return raw.replace(/^https?:\/\//, '');
  }

  loadProfile(event?: CustomEvent): void {
    this.loading = true;

    this.usersService.getCurrentUser().subscribe({
      next: (response) => {
        const user = response.user;
        const profile = user.profile || {};
        this.currentUser = user;

        this.profileForm.patchValue({
          avatar: profile.avatar || '',
          company_name: profile.company_name || profile.title || this.deriveFallbackCompanyName(user),
          industry: profile.industry || profile.category || 'Technology',
          company_size: profile.company_size || 'small',
          website_url: this.normalizeWebsiteValue(profile.website_url || ''),
          bio: profile.bio || '',
          location: typeof profile.location === 'string' ? profile.location : profile.location?.name || '',
          public_email: profile.public_email || user.email || '',
          phone: profile.phone || '',
        });

        this.loading = false;
        this.completeRefresh(event);
      },
      error: (error) => {
        console.error('Failed to load client profile:', error);
        this.loading = false;
        this.completeRefresh(event);
        void this.presentToast('Unable to load client profile right now.', 'danger');
      },
    });
  }

  async uploadLogo(): Promise<void> {
    const selection = await this.nativeFileSourceService.pickPhoto();
    const file = selection?.file;
    if (!file) {
      return;
    }

    const validation = this.fileUploadService.validateFile(file, 'photo');
    if (!validation.valid) {
      await this.presentToast(validation.error || 'Invalid logo file.', 'danger');
      return;
    }

    this.uploadingLogo = true;
    this.logoUploadProgress = 0;

    this.fileUploadService.uploadWithProgress(file, 'photo').subscribe({
      next: async (response) => {
        if (!response) {
          return;
        }

        this.uploadingLogo = false;
        this.logoUploadProgress = 100;
        this.profileForm.patchValue({ avatar: response.url });
        await this.presentToast('Company logo updated.', 'success');
      },
      error: async (error) => {
        console.error('Logo upload failed:', error);
        this.uploadingLogo = false;
        this.logoUploadProgress = 0;
        await this.presentToast('Unable to upload logo right now.', 'danger');
      },
    });
  }

  async saveProfile(): Promise<void> {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      await this.presentToast('Please complete the required company fields.', 'warning');
      return;
    }

    const formValue = this.profileForm.getRawValue();

    this.saving = true;
    this.usersService.updateProfile({
      avatar: formValue.avatar,
      company_name: formValue.company_name,
      title: formValue.company_name,
      industry: formValue.industry,
      category: formValue.industry,
      company_size: formValue.company_size,
      website_url: this.normalizeWebsiteValue(formValue.website_url),
      bio: formValue.bio,
      location: formValue.location,
      public_email: formValue.public_email,
      phone: formValue.phone,
    }).subscribe({
      next: async (response) => {
        this.currentUser = response.user;
        this.saving = false;
        await this.presentToast('Client profile saved.', 'success');
      },
      error: async (error) => {
        console.error('Saving client profile failed:', error);
        this.saving = false;
        await this.presentToast('Unable to save your changes right now.', 'danger');
      },
    });
  }

  cancelChanges(): void {
    if (this.currentUser) {
      this.loadProfile();
      return;
    }

    void this.goBack();
  }

  async goBack(): Promise<void> {
    if (window.history.length > 1) {
      this.location.back();
      return;
    }

    await this.router.navigateByUrl('/home');
  }

  openReviews(): void {
    void this.router.navigateByUrl('/client/profile/reviews');
  }

  openHires(): void {
    void this.router.navigateByUrl('/client/hires');
  }

  async logout(): Promise<void> {
    this.authService.logout();
    await this.router.navigateByUrl('/login');
  }

  isFieldInvalid(controlName: string): boolean {
    const control = this.profileForm.get(controlName);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  trackBySize(_: number, option: CompanySizeOption): string {
    return option.value;
  }

  private deriveFallbackCompanyName(user: User): string {
    const combined = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
    return combined || user.email?.split('@')[0] || 'Client Account';
  }

  private normalizeWebsiteValue(value: string): string {
    const trimmed = (value || '').trim();
    if (!trimmed) {
      return '';
    }

    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }

    return `https://${trimmed}`;
  }

  private completeRefresh(event?: CustomEvent): void {
    const refresher = event?.target as { complete?: () => void } | null;
    refresher?.complete?.();
  }

  private async presentToast(message: string, color: 'success' | 'warning' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      position: 'top',
      color,
    });
    await toast.present();
  }
}

import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { animate, keyframes, style, transition, trigger } from '@angular/animations';
import { firstValueFrom, Subscription } from 'rxjs';
import { COUNTRIES } from '../models/countries';
import { User } from '../models/user.model';
import { UsersService } from '../services/api/users/users.service';
import { ProfileService, Category, EducationDegree, Currency } from '../services/api/profile/profile.service';
import { FileUploadService } from '../services/api/upload/file-upload.service';
import { environment } from '../../environments/environment';

interface EducationEntry {
  degree: string;
  field: string;
  startYear: string;
  endYear: string;
}

interface PortfolioEntry {
  title: string;
  description: string;
  link: string;
}

interface StepMeta {
  id: number;
  title: string;
  subtitle: string;
}

interface HealthCard {
  title: string;
  subtitle: string;
  icon: string;
  boost?: string;
  complete: boolean;
}

interface CountryOption {
  code: string;
  name: string;
}

@Component({
  selector: 'app-profile-setup',
  templateUrl: './profile-setup.page.html',
  styleUrls: ['./profile-setup.page.scss'],
  standalone: false,
  animations: [
    trigger('floatAnimation', [
      transition(':enter', [
        animate('4s ease-in-out', keyframes([
          style({ transform: 'translateY(0px)', offset: 0 }),
          style({ transform: 'translateY(-12px)', offset: 0.5 }),
          style({ transform: 'translateY(0px)', offset: 1 }),
        ])),
      ]),
    ]),
    trigger('fadeInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('0.3s ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),
    trigger('slideInRight', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(20px)' }),
        animate('0.3s ease-out', style({ opacity: 1, transform: 'translateX(0)' })),
      ]),
    ]),
  ],
})
export class ProfileSetupPage implements OnInit, OnDestroy {
  private readonly uploadsBaseUrl = environment.apiUrl.replace(/\/api$/, '');
  currentStep = 0;
  readonly totalSteps = 6;
  showNudgeModal = false;
  countries = COUNTRIES;
  loadingProfile = false;
  savingProfile = false;

  categories: Category[] = [];
  skillsSuggestions: string[] = [];
  educationDegrees: EducationDegree[] = [];
  currencies: Currency[] = [];

  selectedSkills: string[] = [];
  selectedCategory = '';
  skillsSearchTerm = '';

  stepMeta: StepMeta[] = [
    { id: 0, title: 'Welcome', subtitle: 'Let\'s set up your profile' },
    { id: 1, title: 'Basic Info', subtitle: 'Tell us about yourself' },
    { id: 2, title: 'Professional Bio', subtitle: 'Show clients how you work' },
    { id: 3, title: 'Skills & Category', subtitle: 'What do you do best?' },
    { id: 4, title: 'Experience', subtitle: 'Share your background' },
    { id: 5, title: 'Portfolio', subtitle: 'Show your work' },
    { id: 6, title: 'Pricing & Availability', subtitle: 'Set your rates and availability' },
  ];
  profileForm: FormGroup;
  uploading = false;
  uploadingPhotoProgress = 0;
  uploadingCVProgress = 0;
  loadingMessage = 'Loading your profile...';
  private uploadProgressSub?: Subscription;
  private activeUploadType: 'photo' | 'cv' | null = null;
  readonly compareCountry = (first: CountryOption | string | null, second: CountryOption | string | null): boolean => {
    const firstCode = typeof first === 'string' ? first : first?.code;
    const secondCode = typeof second === 'string' ? second : second?.code;
    return firstCode === secondCode;
  };

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private alertCtrl: AlertController,
    private toastController: ToastController,
    private usersService: UsersService,
    @Inject(ProfileService) private profileService: ProfileService,
    private fileUploadService: FileUploadService,
  ) {
    this.profileForm = this.fb.group({
      profilePhoto: [''],
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      title: ['', [Validators.required, Validators.minLength(3)]],
      location: [''],
      bio: ['', [Validators.required, Validators.maxLength(300), Validators.minLength(50)]],
      skills: this.fb.array([]),
      category: ['', Validators.required],
      cv: [''],
      education: this.fb.array([]),
      portfolio: this.fb.array([]),
      hourlyRate: ['', [Validators.required, Validators.min(5), Validators.max(1000)]],
      currency: ['USD'],
      availability: ['available_now', Validators.required],
      minBudget: [''],
    });
  }

  ngOnInit(): void {
    this.subscribeToUploadProgress();
    this.loadReferenceData();
    this.loadCurrentUser();
  }

  ngOnDestroy(): void {
    this.uploadProgressSub?.unsubscribe();
  }

  async loadReferenceData(): Promise<void> {
    try {
      const [categoriesRes, skillsRes, degreesRes, currenciesRes] = await Promise.all([
        firstValueFrom(this.profileService.getCategories()),
        firstValueFrom(this.profileService.getSkills()),
        firstValueFrom(this.profileService.getEducationDegrees()),
        firstValueFrom(this.profileService.getCurrencies()),
      ]);

      this.categories = categoriesRes?.categories || [];
      this.skillsSuggestions = skillsRes?.skills || [];
      this.educationDegrees = degreesRes?.degrees || [];
      this.currencies = currenciesRes?.currencies || [];
    } catch (error) {
      console.error('Failed to load reference data:', error);
      this.loadFallbackData();
    }
  }

  private loadFallbackData(): void {
    this.categories = [
      { id: 'web-dev', name: 'Web Development', icon: 'code-slash-outline', description: 'Frontend, backend, and full-stack development' },
      { id: 'mobile', name: 'Mobile Development', icon: 'phone-portrait-outline', description: 'iOS, Android, and cross-platform apps' },
      { id: 'ai-ml', name: 'AI & Machine Learning', icon: 'hardware-chip-outline', description: 'AI models, data science, and ML solutions' },
      { id: 'ui-ux', name: 'UI/UX Design', icon: 'color-palette-outline', description: 'User interface and experience design' },
    ];
    this.skillsSuggestions = ['JavaScript', 'Python', 'React', 'Node.js', 'Figma', 'UI/UX'];
    this.educationDegrees = [
      { value: 'bachelor', label: 'Bachelor\'s Degree' },
      { value: 'master', label: 'Master\'s Degree' },
      { value: 'phd', label: 'PhD/Doctorate' },
    ];
    this.currencies = [
      { code: 'USD', symbol: '$', name: 'US Dollar' },
      { code: 'EUR', symbol: 'EUR', name: 'Euro' },
      { code: 'TND', symbol: 'TND', name: 'Tunisian Dinar' },
    ];
  }

  loadCurrentUser(): void {
    this.loadingProfile = true;
    this.usersService.getCurrentUser().subscribe({
      next: (res) => {
        this.loadingProfile = false;
        const user = res.user;
        if (!user) {
          return;
        }

        const fullName = [user.first_name, user.last_name]
          .filter(Boolean)
          .join(' ');
        const profile = user.profile || {};
        this.selectedCategory = profile.category || '';

        this.profileForm.patchValue({
          profilePhoto: profile.avatar || '',
          fullName: fullName || '',
          title: profile.title || '',
          location: profile.location || '',
          bio: profile.bio || '',
          hourlyRate: profile.hourly_rate || '',
          currency: profile.currency || 'USD',
          availability: profile.availability || 'available_now',
          cv: profile.cv_url || '',
          category: profile.category || '',
          minBudget: profile.min_budget || '',
        });

        const skills = Array.isArray(profile.skills) ? profile.skills : [];
        this.selectedSkills = skills;
        const skillsArr = this.profileForm.get('skills') as FormArray;
        skillsArr.clear();
        this.selectedSkills.forEach((skill) => skillsArr.push(this.fb.control(skill)));

        const portfolio = Array.isArray(profile.portfolio) ? profile.portfolio : [];
        const portfolioArr = this.profileForm.get('portfolio') as FormArray;
        portfolioArr.clear();
        portfolio.forEach((item: any) => {
          portfolioArr.push(this.fb.group({
            title: [item.title, Validators.required],
            description: [item.description, Validators.required],
            link: [item.link],
          }));
        });

        const education = Array.isArray(profile.education) ? profile.education : [];
        const educationArr = this.profileForm.get('education') as FormArray;
        educationArr.clear();
        education.forEach((item: any) => {
          educationArr.push(this.fb.group({
            degree: [item.degree, Validators.required],
            field: [item.field, Validators.required],
            startYear: [item.startYear, Validators.required],
            endYear: [item.endYear, Validators.required],
          }));
        });
      },
      error: (err) => {
        this.loadingProfile = false;
        console.error('Failed to load user profile:', err);
        this.presentToast('Failed to load profile data. Please refresh and try again.', 'danger');
      },
    });
  }

  get educationEntries(): EducationEntry[] {
    return (this.profileForm.get('education') as FormArray).value as EducationEntry[];
  }

  get educationControls(): FormGroup[] {
    return (this.profileForm.get('education') as FormArray).controls as FormGroup[];
  }

  get portfolioItems(): PortfolioEntry[] {
    return (this.profileForm.get('portfolio') as FormArray).value as PortfolioEntry[];
  }

  get bioLength(): number {
    return (this.profileForm.get('bio')?.value || '').length;
  }

  get selectedCountryName(): string {
    const location = this.profileForm.get('location')?.value;
    if (!location) {
      return 'Not selected';
    }

    if (typeof location === 'string') {
      return location;
    }

    return location.name || 'Not selected';
  }

  resolveAssetUrl(path?: string | null): string {
    if (!path) {
      return '';
    }

    if (/^https?:\/\//i.test(path)) {
      return path;
    }

    if (path.startsWith('/')) {
      return `${this.uploadsBaseUrl}${path}`;
    }

    return `${this.uploadsBaseUrl}/${path}`;
  }

  get filteredSkillsSuggestions(): string[] {
    const query = this.skillsSearchTerm.trim().toLowerCase();
    if (!query) {
      return this.skillsSuggestions;
    }

    return this.skillsSuggestions.filter((skill) => skill.toLowerCase().includes(query));
  }

  get profileCompleteness(): number {
    const checks = [
      !!this.profileForm.get('profilePhoto')?.value,
      !!this.profileForm.get('fullName')?.value,
      !!this.profileForm.get('title')?.value,
      !!this.profileForm.get('bio')?.value,
      this.selectedSkills.length > 0,
      !!this.selectedCategory,
      !!this.profileForm.get('cv')?.value,
      this.educationEntries.length > 0,
      this.portfolioItems.length > 0,
      !!this.profileForm.get('hourlyRate')?.value,
      !!this.profileForm.get('availability')?.value,
    ];

    const done = checks.filter(Boolean).length;
    return Math.round((done / checks.length) * 100);
  }

  get profileHealthCards(): HealthCard[] {
    return [
      {
        title: 'Basic Information',
        subtitle: this.hasBasicInfo() ? 'Verified and complete' : 'Add name, title, and profile photo',
        icon: 'person-outline',
        complete: this.hasBasicInfo(),
      },
      {
        title: 'Bio & Skills',
        subtitle: this.hasBioAndSkills() ? 'Complete' : 'Add your bio, category, and at least one skill',
        icon: 'document-text-outline',
        complete: this.hasBioAndSkills(),
      },
      {
        title: 'Portfolio',
        subtitle: this.portfolioItems.length > 0 ? 'Looks good' : 'Add 1 project to unlock',
        icon: 'briefcase-outline',
        boost: '+15%',
        complete: this.portfolioItems.length > 0,
      },
      {
        title: 'Education',
        subtitle: this.educationEntries.length > 0 ? 'Added' : 'Add your education details',
        icon: 'school-outline',
        boost: '+7%',
        complete: this.educationEntries.length > 0,
      },
    ];
  }

  getStepHeader(step: number): StepMeta | undefined {
    return this.stepMeta.find((item) => item.id === step);
  }

  isControlInvalid(controlName: string): boolean {
    const control = this.profileForm.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  getControlError(controlName: string): string {
    const control = this.profileForm.get(controlName);
    if (!control?.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'This field is required.';
    }
    if (control.errors['minlength']) {
      return `Minimum ${control.errors['minlength'].requiredLength} characters.`;
    }
    if (control.errors['maxlength']) {
      return `Maximum ${control.errors['maxlength'].requiredLength} characters.`;
    }
    if (control.errors['min']) {
      return `Value must be at least ${control.errors['min'].min}.`;
    }
    if (control.errors['max']) {
      return `Value must be at most ${control.errors['max'].max}.`;
    }

    return 'Invalid value.';
  }

  selectCategory(cat: string): void {
    this.selectedCategory = cat;
    this.profileForm.patchValue({ category: cat });
    this.updateSkillsForCategory(cat);
  }

  private async updateSkillsForCategory(categoryId: string): Promise<void> {
    try {
      const response = await firstValueFrom(this.profileService.searchSkills('', categoryId));
      if (response?.skills) {
        this.skillsSuggestions = response.skills;
      }
    } catch (error) {
      console.error('Failed to load category-specific skills:', error);
    }
  }

  addEducation(): void {
    const education = this.profileForm.get('education') as FormArray;
    education.push(this.fb.group({
      degree: ['', Validators.required],
      field: ['', Validators.required],
      startYear: ['', Validators.required],
      endYear: ['', Validators.required],
    }));
  }

  removeEducation(index: number): void {
    (this.profileForm.get('education') as FormArray).removeAt(index);
  }

  clearCV(): void {
    this.uploadingCVProgress = 0;
    this.profileForm.patchValue({ cv: '' });
  }

  async promptCustomSkill(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Add Custom Skill',
      inputs: [{ name: 'skill', type: 'text', placeholder: 'e.g. Rust, Blender, SEO' }],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Add',
          handler: (data) => {
            const rawSkill = (data?.skill ?? '').trim();
            if (!rawSkill) {
              return false;
            }
            this.toggleSkill(rawSkill);
            return true;
          },
        },
      ],
    });

    await alert.present();
  }

  toggleSkill(skill: string): void {
    const normalizedSkill = skill.trim();
    if (!normalizedSkill) {
      return;
    }

    const idx = this.selectedSkills.findIndex((value) => value.toLowerCase() === normalizedSkill.toLowerCase());
    if (idx > -1) {
      this.selectedSkills.splice(idx, 1);
    } else {
      this.selectedSkills.push(normalizedSkill);
    }

    const arr = this.profileForm.get('skills') as FormArray;
    arr.clear();
    this.selectedSkills.forEach((item) => arr.push(this.fb.control(item)));
  }

  isSkillSelected(skill: string): boolean {
    return this.selectedSkills.some((selected) => selected.toLowerCase() === skill.toLowerCase());
  }

  async addPortfolioItem(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Add Portfolio Project',
      inputs: [
        { name: 'title', type: 'text', placeholder: 'Project title' },
        { name: 'description', type: 'textarea', placeholder: 'Short description' },
        { name: 'link', type: 'url', placeholder: 'Project link (optional)' },
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Add Project',
          handler: (data) => {
            const title = (data?.title ?? '').trim();
            const description = (data?.description ?? '').trim();
            if (!title || !description) {
              return false;
            }

            const portfolio = this.profileForm.get('portfolio') as FormArray;
            portfolio.push(this.fb.group({
              title: [title, Validators.required],
              description: [description, Validators.required],
              link: [(data?.link ?? '').trim()],
            }));

            this.presentToast('Project added.', 'success');
            return true;
          },
        },
      ],
    });

    await alert.present();
  }

  removePortfolio(index: number): void {
    (this.profileForm.get('portfolio') as FormArray).removeAt(index);
  }

  async editPortfolioItem(index: number): Promise<void> {
    const portfolio = this.profileForm.get('portfolio') as FormArray;
    const item = portfolio.at(index)?.value;
    if (!item) {
      return;
    }

    const alert = await this.alertCtrl.create({
      header: 'Edit Project',
      inputs: [
        { name: 'title', type: 'text', value: item.title, placeholder: 'Project title' },
        { name: 'description', type: 'textarea', value: item.description, placeholder: 'Short description' },
        { name: 'link', type: 'url', value: item.link, placeholder: 'Project link (optional)' },
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Save Changes',
          handler: (data) => {
            const title = (data?.title ?? '').trim();
            const description = (data?.description ?? '').trim();
            if (!title || !description) {
              return false;
            }

            portfolio.at(index)?.patchValue({
              title,
              description,
              link: (data?.link ?? '').trim(),
            });
            this.presentToast('Project updated.', 'success');
            return true;
          },
        },
      ],
    });

    await alert.present();
  }

  nextStep(): void {
    if (!this.canProceedCurrentStep()) {
      return;
    }

    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
      return;
    }

    this.submitProfile();
  }

  backStep(): void {
    if (this.currentStep > 0) {
      this.currentStep--;
    }
  }

  skipStep(): void {
    if (this.profileCompleteness < 80) {
      this.showNudgeModal = true;
      return;
    }

    this.nextStep();
  }

  closeNudge(proceed: boolean): void {
    this.showNudgeModal = false;
    if (proceed) {
      this.nextStep();
      return;
    }

    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
    }
  }

  selectAvailability(value: string): void {
    this.profileForm.patchValue({ availability: value });
  }

  canProceedCurrentStep(): boolean {
    switch (this.currentStep) {
      case 0:
        return true;
      case 1:
        return this.hasBasicInfo(false);
      case 2:
        return !!this.profileForm.get('bio')?.valid;
      case 3:
        return !!this.selectedCategory;
      case 4:
        return true;
      case 5:
        return true;
      case 6:
        return !!this.profileForm.get('hourlyRate')?.valid && !!this.profileForm.get('availability')?.valid;
      default:
        return true;
    }
  }

  getNextLabel(): string {
    if (this.currentStep === 0) {
      return 'Start Profile Setup';
    }
    if (this.currentStep === this.totalSteps) {
      return 'Complete Profile';
    }
    return 'Next Step';
  }

  submitProfile(): void {
    if (this.profileForm.invalid) {
      this.presentAlert('Error', 'Please complete required fields before continuing.');
      return;
    }

    const formData = this.profileForm.value;
    const nameParts = (formData.fullName ?? '').trim().split(' ');
    const first_name = nameParts[0] || '';
    const last_name = nameParts.slice(1).join(' ') || '';

    const payload = {
      first_name,
      last_name,
      bio: formData.bio,
      skills: this.selectedSkills,
      category: formData.category,
      title: formData.title,
      location: formData.location,
      avatar: formData.profilePhoto,
      cv_url: formData.cv,
      hourly_rate: formData.hourlyRate,
      currency: formData.currency,
      availability: formData.availability,
      min_budget: formData.minBudget ? Number(formData.minBudget) : null,
      portfolio: this.portfolioItems.map((item) => ({
        title: item.title,
        description: item.description,
        link: item.link,
      })),
      education: this.educationEntries,
    };

    this.savingProfile = true;
    this.usersService.updateProfile(payload).subscribe({
      next: () => {
        this.savingProfile = false;
        this.currentStep = 7;
        this.presentToast('Profile updated successfully.', 'success');
      },
      error: (err) => {
        this.savingProfile = false;
        console.error('Profile update failed:', err);
        this.presentAlert('Error', 'Unable to save profile now. Please try again.');
      },
    });
  }

  async presentAlert(header: string, message: string): Promise<void> {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['OK'],
    });
    await alert.present();
  }

  goToDashboard(): void {
    this.router.navigate(['/profile']);
  }

  uploadPhoto(event?: Event): void {
    const input = event?.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) {
      return;
    }

    const validation = this.fileUploadService.validateFile(file, 'photo');
    if (!validation.valid) {
      this.presentToast(validation.error || 'Invalid file', 'danger');
      return;
    }

    this.uploading = true;
    this.uploadingPhotoProgress = 0;
    this.activeUploadType = 'photo';

    this.fileUploadService.uploadWithProgress(file, 'photo').subscribe({
      next: (response) => {
        if (!response) {
          return;
        }
        this.uploading = false;
        this.activeUploadType = null;
        this.uploadingPhotoProgress = 100;
        this.profileForm.patchValue({ profilePhoto: response.url });
        this.presentToast('Photo uploaded successfully', 'success');
      },
      error: (err) => {
        this.uploading = false;
        this.activeUploadType = null;
        this.uploadingPhotoProgress = 0;
        console.error('Photo upload error:', err);
        const errorMsg = err?.error?.error || 'Failed to upload photo. Please try again.';
        this.presentToast(errorMsg, 'danger');
      },
    });
  }

  clearPhoto(): void {
    this.uploadingPhotoProgress = 0;
    this.profileForm.patchValue({ profilePhoto: '' });
  }

  uploadCV(event?: Event): void {
    const input = event?.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) {
      return;
    }

    const validation = this.fileUploadService.validateFile(file, 'cv');
    if (!validation.valid) {
      this.presentToast(validation.error || 'Invalid file', 'danger');
      return;
    }

    this.uploading = true;
    this.uploadingCVProgress = 0;
    this.activeUploadType = 'cv';

    this.fileUploadService.uploadWithProgress(file, 'cv').subscribe({
      next: (response) => {
        if (!response) {
          return;
        }
        this.uploading = false;
        this.activeUploadType = null;
        this.uploadingCVProgress = 100;
        this.profileForm.patchValue({ cv: response.url });
        this.presentToast('CV uploaded successfully', 'success');
      },
      error: (err) => {
        this.uploading = false;
        this.activeUploadType = null;
        this.uploadingCVProgress = 0;
        console.error('CV upload error:', err);
        const errorMsg = err?.error?.error || 'Failed to upload CV. Please try again.';
        this.presentToast(errorMsg, 'danger');
      },
    });
  }

  hasBasicInfo(includePhoto = false): boolean {
    const hasName = !!this.profileForm.get('fullName')?.value;
    const hasTitle = !!this.profileForm.get('title')?.value;
    const hasPhoto = !!this.profileForm.get('profilePhoto')?.value;
    return includePhoto ? hasName && hasTitle && hasPhoto : hasName && hasTitle;
  }

  hasBioAndSkills(): boolean {
    return !!this.profileForm.get('bio')?.value && !!this.selectedCategory && this.selectedSkills.length > 0;
  }

  async presentToast(message: string, color: 'success' | 'warning' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'top',
      buttons: [
        {
          text: 'Close',
          role: 'cancel',
        },
      ],
    });
    await toast.present();
  }

  private subscribeToUploadProgress(): void {
    this.uploadProgressSub = this.fileUploadService.getUploadProgress().subscribe((progress) => {
      if (this.activeUploadType === 'photo') {
        this.uploadingPhotoProgress = progress.percentage;
      }
      if (this.activeUploadType === 'cv') {
        this.uploadingCVProgress = progress.percentage;
      }
    });
  }
}

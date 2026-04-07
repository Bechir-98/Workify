import { Component, OnInit, Inject, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertController, LoadingController, ToastController } from '@ionic/angular';
import { UsersService, } from '../services/api/users/users.service';
import { ProfileService, Category, EducationDegree, Currency } from '../services/api/profile/profile.service';
import { FileUploadService } from '../services/api/upload/file-upload.service';
import { animate, keyframes, style, transition, trigger } from '@angular/animations';
import { COUNTRIES } from '../models/countries';
import { User } from '../models/user.model';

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
  image: string;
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
        animate('0.3s ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('slideInRight', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(20px)' }),
        animate('0.3s ease-out', style({ opacity: 1, transform: 'translateX(0)' }))
      ])
    ])
  ],
})
export class ProfileSetupPage implements OnInit {
  currentStep = 0;
  readonly totalSteps = 6;
  showNudgeModal = false;
  countries = COUNTRIES;
  loadingProfile = false;
  savingProfile = false;
  currentUser?: User;

  // Real data from backend
  categories: Category[] = [];
  skillsSuggestions: string[] = [];
  educationDegrees: EducationDegree[] = [];
  currencies: Currency[] = [];

  selectedSkills: string[] = [];
  selectedCategory = '';
  skillsSearchTerm = '';

  // Missing properties
  stepMeta: StepMeta[] = [
    { id: 0, title: 'Welcome', subtitle: 'Let\'s set up your profile' },
    { id: 1, title: 'Basic Info', subtitle: 'Tell us about yourself' },
    { id: 2, title: 'Skills & Category', subtitle: 'What do you do best?' },
    { id: 3, title: 'Experience', subtitle: 'Share your background' },
    { id: 4, title: 'Portfolio', subtitle: 'Show your work' },
    { id: 5, title: 'Pricing', subtitle: 'Set your rates' },
    { id: 6, title: 'Review', subtitle: 'Almost done!' }
  ];
  savedSuccessfully = false;

  profileForm: FormGroup;
  photoFile: File | null = null;
  cvFile: File | null = null;
  uploading = false;
  uploadingPhotoProgress = 0;
  uploadingCVProgress = 0;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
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
    this.loadReferenceData();
    this.loadCurrentUser();
  }

  async loadReferenceData(): Promise<void> {
    try {
      const [categoriesRes, skillsRes, degreesRes, currenciesRes] = await Promise.all([
        this.profileService.getCategories().toPromise(),
        this.profileService.getSkills().toPromise(),
        this.profileService.getEducationDegrees().toPromise(),
        this.profileService.getCurrencies().toPromise()
      ]);

      this.categories = categoriesRes?.categories || [];
      this.skillsSuggestions = skillsRes?.skills || [];
      this.educationDegrees = degreesRes?.degrees || [];
      this.currencies = currenciesRes?.currencies || [];
    } catch (error) {
      console.error('Failed to load reference data:', error);
      // Fallback to basic mock data if API fails
      this.loadFallbackData();
    }
  }

  private loadFallbackData(): void {
    this.categories = [
      { id: 'web-dev', name: 'Web Development', icon: 'code-slash-outline', description: 'Frontend, backend, and full-stack development' },
      { id: 'mobile', name: 'Mobile Development', icon: 'phone-portrait-outline', description: 'iOS, Android, and cross-platform apps' },
      { id: 'ai-ml', name: 'AI & Machine Learning', icon: 'hardware-chip-outline', description: 'AI models, data science, and ML solutions' },
      { id: 'ui-ux', name: 'UI/UX Design', icon: 'color-palette-outline', description: 'User interface and experience design' }
    ];
    this.skillsSuggestions = ['JavaScript', 'Python', 'React', 'Node.js', 'Figma', 'UI/UX'];
    this.educationDegrees = [
      { value: 'bachelor', label: 'Bachelor\'s Degree' },
      { value: 'master', label: 'Master\'s Degree' },
      { value: 'phd', label: 'PhD/Doctorate' }
    ];
    this.currencies = [
      { code: 'USD', symbol: '$', name: 'US Dollar' },
      { code: 'EUR', symbol: '€', name: 'Euro' },
      { code: 'TND', symbol: 'د.ت', name: 'Tunisian Dinar' }
    ];
  }

  loadCurrentUser(): void {
    console.log('🔄 Loading current user profile...');
    const token = localStorage.getItem('token');
    console.log('🔑 Token in localStorage:', token ? token.substring(0, 20) + '...' : 'null');

    this.loadingProfile = true;
    this.usersService.getCurrentUser().subscribe({
      next: (res) => {
        console.log('✅ User profile loaded successfully:', res);
        this.loadingProfile = false;
        this.currentUser = res.user;
        if (this.currentUser) {
          const fullName = [this.currentUser.first_name, this.currentUser.last_name]
            .filter(Boolean)
            .join(' ');
          this.profileForm.patchValue({
            fullName: fullName || '',
            title: this.currentUser.profile?.title || '',
            location: this.currentUser.profile?.location || '',
            bio: this.currentUser.profile?.bio || '',
            hourlyRate: this.currentUser.profile?.hourly_rate || '',
            availability: this.currentUser.profile?.availability || 'available_now',
            cv: this.currentUser.profile?.cv_url || '',
            category: this.currentUser.profile?.title || '',
          });

          const skills = this.currentUser.profile?.skills || [];
          this.selectedSkills = Array.isArray(skills) ? skills : [];
          const skillsArr = this.profileForm.get('skills') as FormArray;
          skillsArr.clear();
          this.selectedSkills.forEach((skill) => skillsArr.push(this.fb.control(skill)));

          const portfolio = this.currentUser.profile?.portfolio || [];
          const portfolioArr = this.profileForm.get('portfolio') as FormArray;
          portfolioArr.clear();
          portfolio.forEach((item: any) => {
            portfolioArr.push(this.fb.group({
              title: [item.title, Validators.required],
              description: [item.description, Validators.required],
              link: [item.link],
              image: [item.image],
            }));
          });

          const education = this.currentUser.profile?.education || [];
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
        }
      },
      error: (err) => {
        this.loadingProfile = false;
        console.error('❌ Failed to load user profile:', err);
        console.error('Error details:', err.error, err.status, err.message);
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

    const total = checks.length;
    const done = checks.filter(Boolean).length;
    return Math.round((done / total) * 100);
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

  getCategoryIcon(cat: string): string {
    const category = this.categories.find(c => c.id === cat);
    return category?.icon ?? 'briefcase-outline';
  }

  getCategoryName(cat: string): string {
    const category = this.categories.find(c => c.id === cat);
    return category?.name ?? cat;
  }

  selectCategory(cat: string): void {
    this.selectedCategory = cat;
    this.profileForm.patchValue({ category: cat });

    // Update skills suggestions based on selected category
    this.updateSkillsForCategory(cat);
  }

  private async updateSkillsForCategory(categoryId: string): Promise<void> {
    try {
      const response = await this.profileService.searchSkills('', categoryId).toPromise();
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
              image: [''],
            }));

            // Show message about optional image upload
            this.presentToast('Project added! You can add an image later.', 'success');
            return true;
          },
        },
      ],
    });

    await alert.present();
  }

  uploadPortfolioImage(index: number, event?: Event): void {
    const input = event?.target as HTMLInputElement;
    const file = input?.files?.[0];
    
    if (!file) {
      return;
    }

    // Validate file
    const validation = this.fileUploadService.validateFile(file, 'portfolio');
    if (!validation.valid) {
      this.presentToast(validation.error || 'Invalid file', 'danger');
      return;
    }

    this.uploading = true;

    // Upload the file
    this.fileUploadService.uploadPortfolioImage(file).subscribe({
      next: (response) => {
        this.uploading = false;
        const portfolio = this.profileForm.get('portfolio') as FormArray;
        const item = portfolio.at(index);
        if (item) {
          item.patchValue({ image: response.url });
          this.presentToast('✅ Portfolio image uploaded', 'success');
        }
      },
      error: (err) => {
        this.uploading = false;
        console.error('Portfolio image upload error:', err);
        const errorMsg = err?.error?.error || 'Failed to upload image. Please try again.';
        this.presentToast(errorMsg, 'danger');
      }
    });
  }

  removePortfolio(index: number): void {
    (this.profileForm.get('portfolio') as FormArray).removeAt(index);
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
    }
  }

  canProceedCurrentStep(): boolean {
    switch (this.currentStep) {
      case 0:
        return true;
      case 1:
        return this.hasBasicInfo(false); // Don't require photo for now
      case 2:
        return !!this.profileForm.get('bio')?.valid;
      case 3:
        return this.selectedSkills.length > 0 && !!this.selectedCategory;
      case 4:
        return true; // Allow proceeding even without CV or education
      case 5:
        return true; // Allow proceeding to review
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
    console.log('🔄 Starting profile submission...');
    console.log('📝 Form validity:', this.profileForm.valid);
    console.log('📝 Form errors:', this.profileForm.errors);
    console.log('📝 Form values:', this.profileForm.value);

    if (this.profileForm.invalid) {
      console.log('❌ Form is invalid, showing alert');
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
      cv_url: formData.cv,
      hourly_rate: formData.hourlyRate,
      availability: formData.availability,
      portfolio: this.portfolioItems,
      education: this.educationEntries,
    };

    console.log('📤 Submitting payload:', payload);

    this.usersService.updateProfile(payload).subscribe({
      next: (response) => {
        console.log('✅ Profile update successful:', response);
        this.savedSuccessfully = true;
        this.presentAlert('Success', 'Profile updated successfully.');
        this.router.navigate(['/inbox']);
      },
      error: (err) => {
        console.error('❌ Profile update failed:', err);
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
    this.router.navigate(['/inbox']);
  }

  uploadPhoto(event?: Event): void {
    const input = event?.target as HTMLInputElement;
    const file = input?.files?.[0];
    
    if (!file) {
      return;
    }

    // Validate file
    const validation = this.fileUploadService.validateFile(file, 'photo');
    if (!validation.valid) {
      this.presentToast(validation.error || 'Invalid file', 'danger');
      return;
    }

    this.photoFile = file;
    this.uploading = true;
    this.uploadingPhotoProgress = 0;

    // Subscribe to progress
    this.fileUploadService.getUploadProgress().subscribe(progress => {
      this.uploadingPhotoProgress = progress.percentage;
    });

    // Upload the file
    this.fileUploadService.uploadProfilePhoto(file).subscribe({
      next: (response) => {
        this.uploading = false;
        this.profileForm.patchValue({ profilePhoto: response.url });
        this.presentToast('✅ Photo uploaded successfully', 'success');
      },
      error: (err) => {
        this.uploading = false;
        console.error('Photo upload error:', err);
        const errorMsg = err?.error?.error || 'Failed to upload photo. Please try again.';
        this.presentToast(errorMsg, 'danger');
      }
    });
  }

  clearPhoto(): void {
    this.photoFile = null;
    this.profileForm.patchValue({ profilePhoto: '' });
  }

  uploadCV(event?: Event): void {
    const input = event?.target as HTMLInputElement;
    const file = input?.files?.[0];
    
    if (!file) {
      return;
    }

    // Validate file
    const validation = this.fileUploadService.validateFile(file, 'cv');
    if (!validation.valid) {
      this.presentToast(validation.error || 'Invalid file', 'danger');
      return;
    }

    this.cvFile = file;
    this.uploading = true;
    this.uploadingCVProgress = 0;

    // Subscribe to progress
    this.fileUploadService.getUploadProgress().subscribe(progress => {
      this.uploadingCVProgress = progress.percentage;
    });

    // Upload the file
    this.fileUploadService.uploadCV(file).subscribe({
      next: (response) => {
        this.uploading = false;
        this.profileForm.patchValue({ cv: response.url });
        this.presentToast('✅ CV uploaded successfully', 'success');
      },
      error: (err) => {
        this.uploading = false;
        console.error('CV upload error:', err);
        const errorMsg = err?.error?.error || 'Failed to upload CV. Please try again.';
        this.presentToast(errorMsg, 'danger');
      }
    });
  }

  private hasBasicInfo(includePhoto = false): boolean {
    const hasName = !!this.profileForm.get('fullName')?.value;
    const hasTitle = !!this.profileForm.get('title')?.value;
    const hasPhoto = !!this.profileForm.get('profilePhoto')?.value;
    return includePhoto ? hasName && hasTitle && hasPhoto : hasName && hasTitle;
  }

  private hasBioAndSkills(): boolean {
    return !!this.profileForm.get('bio')?.value && !!this.selectedCategory && this.selectedSkills.length > 0;
  }

  async presentToast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'top',
      buttons: [
        {
          text: '✕',
          role: 'cancel'
        }
      ]
    });
    await toast.present();
  }
}

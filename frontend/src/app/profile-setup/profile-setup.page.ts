import { Component } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { animate, keyframes, style, transition, trigger } from '@angular/animations';
import { COUNTRIES } from '../models/countries';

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
  ],
})
export class ProfileSetupPage {
  currentStep = 0;
  readonly totalSteps = 6;
  showNudgeModal = false;
  countries = COUNTRIES;

  readonly stepMeta: StepMeta[] = [
    { id: 1, title: 'Basic Info', subtitle: "Let's get the essentials set up." },
    { id: 2, title: 'About You', subtitle: 'Tell clients what makes you stand out.' },
    { id: 3, title: 'Skills & Categories', subtitle: 'Pick the work you want to be hired for.' },
    { id: 4, title: 'CV & Education', subtitle: 'Build trust with your background.' },
    { id: 5, title: 'Portfolio', subtitle: 'Show real work to increase conversions.' },
    { id: 6, title: 'Pricing & Availability', subtitle: 'Set your market position and timing.' },
  ];

  readonly categories = ['Web Dev', 'Mobile', 'AI & ML', 'UI/UX Design'];
  readonly skillsSuggestions = [
    'Flutter',
    'React',
    'Node.js',
    'Python',
    'TypeScript',
    'MongoDB',
    'Figma',
    'GraphQL',
    'Machine Learning',
    'AWS',
  ];

  selectedSkills: string[] = [];
  selectedCategory = '';
  skillsSearchTerm = '';

  profileForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private alertCtrl: AlertController,
  ) {
    this.profileForm = this.fb.group({
      profilePhoto: [''],
      fullName: ['', Validators.required],
      title: ['', Validators.required],
      location: [''],
      bio: ['', [Validators.required, Validators.maxLength(300)]],
      skills: this.fb.array([]),
      category: ['', Validators.required],
      cv: [''],
      education: this.fb.array([]),
      portfolio: this.fb.array([]),
      hourlyRate: ['', [Validators.required, Validators.min(5)]],
      currency: ['USD'],
      availability: ['available_now', Validators.required],
      minBudget: [''],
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
    const map: Record<string, string> = {
      'Web Dev': 'code-slash-outline',
      Mobile: 'phone-portrait-outline',
      'AI & ML': 'hardware-chip-outline',
      'UI/UX Design': 'color-palette-outline',
    };
    return map[cat] ?? 'briefcase-outline';
  }

  selectCategory(cat: string): void {
    this.selectedCategory = cat;
    this.profileForm.patchValue({ category: cat });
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
        { name: 'image', type: 'url', placeholder: 'Image URL (optional)' },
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
              image: [(data?.image ?? '').trim()],
            }));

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
        return this.hasBasicInfo(true);
      case 2:
        return !!this.profileForm.get('bio')?.valid;
      case 3:
        return this.selectedSkills.length > 0 && !!this.selectedCategory;
      case 4:
        return !!this.profileForm.get('cv')?.value || this.educationEntries.length > 0;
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
    console.log('Submitting profile:', this.profileForm.value);
    this.currentStep = 7;
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  uploadPhoto(_event?: Event): void {
    this.profileForm.patchValue({ profilePhoto: 'simulated-photo-url' });
  }

  uploadCV(_event?: Event): void {
    this.profileForm.patchValue({ cv: 'simulated-cv.pdf' });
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
}

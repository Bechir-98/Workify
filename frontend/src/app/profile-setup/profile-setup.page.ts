import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { trigger, animate, style, transition, keyframes } from '@angular/animations';

interface EducationEntry {
  degree: string;
  field: string;
  startYear: string;
  endYear: string;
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
          style({ transform: 'translateY(0px)',   offset: 0    }),
          style({ transform: 'translateY(-12px)', offset: 0.5  }),
          style({ transform: 'translateY(0px)',   offset: 1    }),
        ]))
      ])
    ])
  ]
})
export class ProfileSetupPage {
  currentStep = 0;
  totalSteps  = 6;
  profileForm: FormGroup;
  profileCompleteness = 78;
  showNudgeModal = false;

  categories       = ['Web Dev', 'Mobile', 'AI & ML', 'UI/UX Design'];
  skillsSuggestions = ['Flutter', 'React', 'Node.js', 'Python', 'TypeScript',
                       'MongoDB', 'Figma', 'GraphQL', 'Machine Learning', 'AWS'];
  selectedSkills:  string[]        = [];
  selectedCategory = '';
  educationEntries: EducationEntry[] = [];
  portfolioItems:  any[]           = [];

  constructor(
    private fb:        FormBuilder,
    private router:    Router,
    private alertCtrl: AlertController
  ) {
    this.profileForm = this.fb.group({
      profilePhoto: [''],
      fullName:     ['', Validators.required],
      title:        ['', Validators.required],
      location:     [''],
      bio:          ['', [Validators.required, Validators.maxLength(300)]],
      skills:       this.fb.array([]),
      category:     ['', Validators.required],
      cv:           [''],
      education:    this.fb.array([]),
      portfolio:    this.fb.array([]),
      hourlyRate:   ['', [Validators.required, Validators.min(5)]],
      currency:     ['USD'],
      availability: ['available_now', Validators.required],
      minBudget:    [''],
    });
  }

  // ── Helpers ──────────────────────────────────────
  getCategoryIcon(cat: string): string {
    const map: Record<string, string> = {
      'Web Dev':      'code-slash-outline',
      'Mobile':       'phone-portrait-outline',
      'AI & ML':      'hardware-chip-outline',
      'UI/UX Design': 'color-palette-outline',
    };
    return map[cat] ?? 'briefcase-outline';
  }

  // ── Category ─────────────────────────────────────
  selectCategory(cat: string) {
    this.selectedCategory = cat;
    this.profileForm.patchValue({ category: cat });
  }

  // ── Education ────────────────────────────────────
  addEducation() {
    const education = this.profileForm.get('education') as FormArray;
    education.push(this.fb.group({
      degree:    ['', Validators.required],
      field:     ['', Validators.required],
      startYear: ['', Validators.required],
      endYear:   ['', Validators.required],
    }));
    this.educationEntries.push({ degree: '', field: '', startYear: '', endYear: '' });
  }

  removeEducation(index: number) {
    (this.profileForm.get('education') as FormArray).removeAt(index);
    this.educationEntries.splice(index, 1);
  }

  updateEducationField(index: number, field: keyof EducationEntry, value: string) {
    this.educationEntries[index][field] = value;
    (this.profileForm.get('education') as FormArray).at(index)?.patchValue({ [field]: value });
  }

  // ── Portfolio ────────────────────────────────────
  addPortfolioItem(item: { title: string; description: string; link: string; image: string }) {
    const portfolio = this.profileForm.get('portfolio') as FormArray;
    portfolio.push(this.fb.group({
      title:       [item.title],
      description: [item.description],
      link:        [item.link],
      image:       [item.image],
    }));
    this.portfolioItems.push({ ...item });
  }

  removePortfolio(index: number) {
    (this.profileForm.get('portfolio') as FormArray).removeAt(index);
    this.portfolioItems.splice(index, 1);
  }

  // ── Skills ───────────────────────────────────────
  toggleSkill(skill: string) {
    const idx = this.selectedSkills.indexOf(skill);
    if (idx > -1) { this.selectedSkills.splice(idx, 1); }
    else          { this.selectedSkills.push(skill); }

    const arr = this.profileForm.get('skills') as FormArray;
    arr.clear();
    this.selectedSkills.forEach(s => arr.push(this.fb.control(s)));
  }

  // ── Navigation ───────────────────────────────────
  nextStep() {
    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
    } else {
      this.submitProfile();
    }
  }

  backStep() {
    if (this.currentStep > 0) this.currentStep--;
  }

  skipStep() {
    if (this.profileCompleteness < 80) {
      this.showNudgeModal = true;
    } else {
      this.nextStep();
    }
  }

  closeNudge(proceed: boolean) {
    this.showNudgeModal = false;
    if (proceed) this.nextStep();
  }

  // ── Submit ───────────────────────────────────────
  submitProfile() {
    console.log('Submitting profile:', this.profileForm.value);
    this.currentStep = 7;
  }

  goToDashboard() {
    this.router.navigate(['/dashboard']);
  }

  // ── Uploads ──────────────────────────────────────
  uploadPhoto(_event?: Event) {
    this.profileForm.patchValue({ profilePhoto: 'simulated-photo-url' });
  }

  uploadCV(_event?: Event) {
    this.profileForm.patchValue({ cv: 'simulated-cv.pdf' });
  }
}

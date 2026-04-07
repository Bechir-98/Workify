export interface EducationEntry {
  degree: string;
  field: string;
  startYear: string;
  endYear: string;
}

export interface PortfolioEntry {
  title: string;
  description: string;
  link: string;
}

export interface StepMeta {
  id: number;
  title: string;
  subtitle: string;
}

export interface HealthCard {
  title: string;
  subtitle: string;
  icon: string;
  boost?: string;
  complete: boolean;
}

export interface CountryOption {
  code: string;
  name: string;
}

export const PROFILE_SETUP_STEPS: StepMeta[] = [
  { id: 0, title: 'Welcome', subtitle: 'Let\'s set up your profile' },
  { id: 1, title: 'Basic Info', subtitle: 'Tell us about yourself' },
  { id: 2, title: 'Professional Bio', subtitle: 'Show clients how you work' },
  { id: 3, title: 'Skills & Category', subtitle: 'What do you do best?' },
  { id: 4, title: 'Experience', subtitle: 'Share your background' },
  { id: 5, title: 'Portfolio', subtitle: 'Show your work' },
  { id: 6, title: 'Pricing & Availability', subtitle: 'Set your rates and availability' },
];

export const FALLBACK_PROFILE_CATEGORIES = [
  { id: 'web-dev', name: 'Web Development', icon: 'code-slash-outline', description: 'Frontend, backend, and full-stack development' },
  { id: 'mobile', name: 'Mobile Development', icon: 'phone-portrait-outline', description: 'iOS, Android, and cross-platform apps' },
  { id: 'ai-ml', name: 'AI & Machine Learning', icon: 'hardware-chip-outline', description: 'AI models, data science, and ML solutions' },
  { id: 'ui-ux', name: 'UI/UX Design', icon: 'color-palette-outline', description: 'User interface and experience design' },
];

export const FALLBACK_PROFILE_SKILLS = ['JavaScript', 'Python', 'React', 'Node.js', 'Figma', 'UI/UX'];

export const FALLBACK_EDUCATION_DEGREES = [
  { value: 'bachelor', label: 'Bachelor\'s Degree' },
  { value: 'master', label: 'Master\'s Degree' },
  { value: 'phd', label: 'PhD/Doctorate' },
];

export const FALLBACK_CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: 'EUR', name: 'Euro' },
  { code: 'TND', symbol: 'TND', name: 'Tunisian Dinar' },
];

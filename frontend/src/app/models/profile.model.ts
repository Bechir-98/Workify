export interface Category {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface Skill {
  name: string;
  category?: string;
}

export interface EducationDegree {
  value: string;
  label: string;
}

export interface Currency {
  code: string;
  symbol: string;
  name: string;
}

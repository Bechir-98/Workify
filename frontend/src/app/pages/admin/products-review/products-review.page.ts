import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/api/auth/auth.service';

interface ReviewProduct {
  title: string;
  price: string;
  author: string;
  authorInitials: string;
  badge: string;
  badgeTone: 'blue' | 'amber';
  metaOneLabel: string;
  metaOneValue: string;
  metaTwoLabel: string;
  metaTwoValue: string;
  icon: string;
}

@Component({
  selector: 'app-admin-products-review',
  templateUrl: './products-review.page.html',
  styleUrls: ['./products-review.page.scss'],
  standalone: false,
})
export class AdminProductsReviewPage {
  readonly products: ReviewProduct[] = [
    {
      title: 'E-Commerce Starter Kit (React + Tailwind)',
      price: '$49',
      author: '@alex_dev',
      authorInitials: 'AD',
      badge: 'Code',
      badgeTone: 'blue',
      metaOneLabel: 'Version',
      metaOneValue: 'v1.2.0',
      metaTwoLabel: 'License',
      metaTwoValue: 'Commercial',
      icon: 'cube-outline',
    },
    {
      title: 'Modern Villa UI Kit - Figma Design System',
      price: '$29',
      author: '@sarah_studio',
      authorInitials: 'SS',
      badge: 'Design',
      badgeTone: 'amber',
      metaOneLabel: 'Pages',
      metaOneValue: '42 Screens',
      metaTwoLabel: 'Format',
      metaTwoValue: '.FIG, .SVG',
      icon: 'color-wand-outline',
    },
  ];

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
  ) {}

  goBack(): void {
    this.router.navigateByUrl('/admin');
  }

  logout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/login');
  }
}

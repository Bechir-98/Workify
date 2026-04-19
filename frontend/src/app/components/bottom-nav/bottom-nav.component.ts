import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/api/auth/auth.service';

@Component({
  selector: 'app-bottom-nav',
  templateUrl: './bottom-nav.component.html',
  styleUrls: ['./bottom-nav.component.scss'],
  standalone:false
})
export class BottomNavComponent {

  readonly navItems = [
    { label: 'Home',    icon: 'grid-outline',       route: '/home'     },
    { label: 'Users',   icon: 'people-outline',      route: '/users'    },
    { label: 'Inbox',   icon: 'chatbox-outline',     route: '/inbox'    },
  ];

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
  ) {}

  get profileRoute(): string {
    return this.authService.getProfileRoute();
  }

  isActive(route: string): boolean {
    return this.router.url === route || this.router.url.startsWith(`${route}/`);
  }

  navigate(route: string) {
    this.router.navigateByUrl(route);
  }
}

import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-bottom-nav',
  templateUrl: './bottom-nav.component.html',
  styleUrls: ['./bottom-nav.component.scss'],
  standalone:false
})
export class BottomNavComponent {

  navItems = [
    { label: 'Home',    icon: 'grid-outline',       route: '/home'     },
    { label: 'Gigs',    icon: 'search-outline',      route: '/gigs'     },
    { label: 'Store',   icon: 'bag-handle-outline',  route: '/store'    },
    { label: 'Inbox',   icon: 'chatbox-outline',     route: '/inbox'    },
    { label: 'Profile', icon: 'person-outline',      route: '/profile'  },
  ];

  constructor(private router: Router) {}

  isActive(route: string): boolean {
    return this.router.url === route;
  }

  navigate(route: string) {
    this.router.navigateByUrl(route);
  }
}

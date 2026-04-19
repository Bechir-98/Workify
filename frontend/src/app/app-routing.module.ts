import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { NoAuthGuard } from './guards/no-auth.guard';

const routes: Routes = [
  {
    path: 'login',
    canActivate: [NoAuthGuard],
    loadChildren: () =>
      import('./pages/auth/login/login.module').then(m => m.LoginPageModule)
  },

  {
    path: 'register',
    canActivate: [NoAuthGuard],
    loadChildren: () => import('./pages/auth/register/register.module').then( m => m.RegisterPageModule)
  },

  {
    path: 'profile-setup',
    canActivate: [AuthGuard],
    loadChildren: () => import('./pages/profile-setup/profile-setup.module').then( m => m.ProfileSetupPageModule)
  },

  {
    path: 'inbox',
    loadChildren: () => import('./pages/message/inbox/inbox.module').then( m => m.InboxPageModule)}
    ,
    {
    path: 'job-marketplace',
    loadChildren: () =>
      import('./pages/job-marketplace/job-marketplace.module').then(m => m.JobMarketplacePageModule)
  },

  {
        path: 'chat/:id',
        loadChildren: () =>
          import('./pages/message/chat/chat.module').then(m => m.ChatPageModule)
      },
  {
    path: 'home',
    loadChildren: () => import('./pages/home/home.module').then(m => m.HomePageModule)
  },
  {
    path: 'profile',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/profile/freelancer-profile/freelancer-profile.module').then(m => m.FreelancerProfilePageModule)
  },
  {
    path: 'client/profile',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/profile/client-profile/client-edit-profile/client-edit-profile.module').then(m => m.ClientEditProfilePageModule)
  },
  {
    path: 'client/profile/reviews',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/profile/client-profile/client-reviews/client-reviews.module').then(m => m.ClientReviewsPageModule)
  },
  {
    path: 'client/hires',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/profile/client-profile/client-hires/client-hires.module').then(m => m.ClientHiresPageModule)
  },
  {
    path: 'users',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/users/users.module').then(m => m.UsersPageModule)
  },
  {
    path: 'admin',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/admin/dashboard/dashboard.module').then(m => m.AdminDashboardPageModule)
  },
  {
    path: 'admin/products-review',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/admin/products-review/products-review.module').then(m => m.AdminProductsReviewPageModule)
  },
  {
    path: 'admin/freelancer-verifications',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/admin/freelancer-verifications/freelancer-verifications.module').then(m => m.FreelancerVerificationsPageModule)
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  }
,
  {
    path: '**',
    redirectTo: 'login'
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      preloadingStrategy: PreloadAllModules
    })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}

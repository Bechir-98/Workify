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
    path: 'users',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./pages/users/users.module').then(m => m.UsersPageModule)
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

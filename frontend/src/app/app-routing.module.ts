import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'login',
    loadChildren: () =>
      import('./pages/auth/login/login.module').then(m => m.LoginPageModule)
  },

  {
    path: 'register',
    loadChildren: () => import('./pages/auth/register/register.module').then( m => m.RegisterPageModule)
  },

  {
    path: 'profile-setup',
    loadChildren: () => import('./profile-setup/profile-setup.module').then( m => m.ProfileSetupPageModule)
  },

  {
    path: 'inbox',
    loadChildren: () => import('./pages/message/inbox/inbox.module').then( m => m.InboxPageModule)
    path: 'job-marketplace',
    loadChildren: () =>
      import('./job-marketplace/job-marketplace.module').then(m => m.JobMarketplacePageModule)
  },

  {
        path: 'chat/:id',
        loadChildren: () =>
          import('./pages/message/chat/chat.module').then(m => m.ChatPageModule)
      }



// {
//     path: '**',
//     redirectTo: 'login'
//   },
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

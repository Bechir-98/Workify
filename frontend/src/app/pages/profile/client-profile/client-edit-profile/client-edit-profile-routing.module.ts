import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClientEditProfilePage } from './client-edit-profile.page';

const routes: Routes = [
  {
    path: '',
    component: ClientEditProfilePage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ClientEditProfilePageRoutingModule {}

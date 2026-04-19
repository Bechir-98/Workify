import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FreelancerVerificationsPage } from './freelancer-verifications.page';

const routes: Routes = [
  {
    path: '',
    component: FreelancerVerificationsPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FreelancerVerificationsPageRoutingModule {}

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { FreelancerProfilePageRoutingModule } from './freelancer-profile-routing.module';
import { FreelancerProfilePage } from './freelancer-profile.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    FreelancerProfilePageRoutingModule,
  ],
  declarations: [FreelancerProfilePage],
})
export class FreelancerProfilePageModule {}

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { FreelancerVerificationsPageRoutingModule } from './freelancer-verifications-routing.module';
import { FreelancerVerificationsPage } from './freelancer-verifications.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    FreelancerVerificationsPageRoutingModule,
  ],
  declarations: [FreelancerVerificationsPage],
})
export class FreelancerVerificationsPageModule {}

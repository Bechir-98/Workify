import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ProfileSetupPageRoutingModule } from './profile-setup-routing.module';

import { ProfileSetupPage } from './profile-setup.page';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule, // ← Required for formControlName / formGroup
    FormsModule,         // ← Required for ngModel (used in education standalone controls)
    IonicModule,
    ProfileSetupPageRoutingModule
  ],
  declarations: [ProfileSetupPage]
})
export class ProfileSetupPageModule {}

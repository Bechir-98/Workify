import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ClientEditProfilePageRoutingModule } from './client-edit-profile-routing.module';
import { ClientEditProfilePage } from './client-edit-profile.page';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    ClientEditProfilePageRoutingModule,
  ],
  declarations: [ClientEditProfilePage],
})
export class ClientEditProfilePageModule {}

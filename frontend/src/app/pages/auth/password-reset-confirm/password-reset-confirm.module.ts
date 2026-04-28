import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { PasswordResetConfirmPageRoutingModule } from './password-reset-confirm-routing.module';
import { PasswordResetConfirmPage } from './password-reset-confirm.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PasswordResetConfirmPageRoutingModule,
  ],
  declarations: [PasswordResetConfirmPage],
})
export class PasswordResetConfirmPageModule {}


import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { AdminWithdrawalsPageRoutingModule } from './withdrawals-routing.module';
import { AdminWithdrawalsPage } from './withdrawals.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    AdminWithdrawalsPageRoutingModule,
  ],
  declarations: [AdminWithdrawalsPage],
})
export class AdminWithdrawalsPageModule {}


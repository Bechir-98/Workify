import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { AdminUsersManagePageRoutingModule } from './users-manage-routing.module';
import { AdminUsersManagePage } from './users-manage.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    AdminUsersManagePageRoutingModule,
  ],
  declarations: [AdminUsersManagePage],
})
export class AdminUsersManagePageModule {}


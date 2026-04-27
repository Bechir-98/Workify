import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { ProposalCreatePageRoutingModule } from './proposal-create-routing.module';
import { ProposalCreatePage } from './proposal-create.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ProposalCreatePageRoutingModule,
  ],
  declarations: [ProposalCreatePage],
})
export class ProposalCreatePageModule {}


import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ReferenceDataPageRoutingModule } from './reference-data-routing.module';
import { ReferenceDataPage } from './reference-data.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ReferenceDataPageRoutingModule,
  ],
  declarations: [ReferenceDataPage],
})
export class ReferenceDataPageModule {}


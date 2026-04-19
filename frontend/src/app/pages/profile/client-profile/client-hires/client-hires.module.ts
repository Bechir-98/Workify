import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { ClientHiresPageRoutingModule } from './client-hires-routing.module';
import { ClientHiresPage } from './client-hires.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    ClientHiresPageRoutingModule,
  ],
  declarations: [ClientHiresPage],
})
export class ClientHiresPageModule {}

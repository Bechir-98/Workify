import { Component } from '@angular/core';
import { NavController } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage {
constructor(private navCtrl: NavController

  ) {}

 showPassword: boolean = false;

 signup(){
   this.navCtrl.navigateRoot('/register')
   }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }
}

import { Component } from '@angular/core';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,   // ← either add this or remove standalone entirely
})
export class LoginPage {

  selectedRole: string = 'freelancer';
  showPassword: boolean = false;

  selectRole(role: string) {
    this.selectedRole = role;
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }
}

import { Component, inject } from '@angular/core';
import { AuthService } from '../../../services/auth.service';

@Component({
  imports: [],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  readonly authService = inject(AuthService);
  readonly isLoggedIn = this.authService.isLoggedIn;

}

import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-account',
  styleUrl: './account.css',
  templateUrl: './account.html',
})
export default class Account {}

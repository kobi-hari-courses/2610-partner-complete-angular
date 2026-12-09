import { Component, inject } from '@angular/core';
import { ABC } from '../../tokens/abc.token';

@Component({
  imports: [],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export default class Home {
  readonly abc = inject(ABC);

}

import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { injectNumbers, provideNumbers, numberProvides } from './tokens/my-numbers.token';
import { injectConfig } from './tokens/config.token';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css', 
  providers: [
    ...numberProvides(5, 6)
  ]  
})
export class App {
  protected readonly title = signal('advanced-di');
  readonly myNumber = injectNumbers();
  readonly config = injectConfig();

  constructor() {
    console.log('numbers in component', this.myNumber);
  }
}

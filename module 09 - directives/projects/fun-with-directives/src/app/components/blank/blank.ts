import { Component, effect, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-blank',
  styleUrl: './blank.css',
  templateUrl: './blank.html',
})
export class Blank {
  readonly color = input('black');

  constructor() {
    effect(() => {
      console.log('Blank Color = ', this.color());
    })
  }

}

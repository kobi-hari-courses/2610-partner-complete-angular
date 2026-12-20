import { Component, signal } from '@angular/core';
import { HighlightDirective } from './highlight.directive';
import { Blank } from './components/blank/blank';
import { ImageTooltipDirective } from './image-tooltip.directive';
import { CrazyButton } from './components/crazy-button/crazy-button';
import { MouseMoveDirective } from './mouse-move.directive';


@Component({
  selector: 'app-root',
  imports: [HighlightDirective, Blank, ImageTooltipDirective, CrazyButton, MouseMoveDirective],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  onThirdClick(message: string) {
    console.log(message);
  }
  
  reset(blanky: HighlightDirective) {
    console.log(blanky, blanky.constructor.name);
    blanky.counter.set(1);
  }
}

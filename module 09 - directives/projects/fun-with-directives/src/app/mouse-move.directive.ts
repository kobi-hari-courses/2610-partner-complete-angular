import { Directive, signal } from "@angular/core";

@Directive({
  selector: '[mouse-move]', 
  host: {
    '(mousemove)': 'setXy($event)', 
    '[style.--mouse-x]': 'x() + "px"',
    '[style.--mouse-y]': 'y() + "px"'
  }
})
export class MouseMoveDirective {
  readonly x = signal(0);
  readonly y = signal(0);

  setXy(ev: MouseEvent) {
    this.x.set(ev.clientX);
    this.y.set(ev.clientY);
  }
}
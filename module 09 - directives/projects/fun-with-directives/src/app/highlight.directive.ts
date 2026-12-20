import { Directive, inject, ElementRef, Renderer2, signal, computed, input, effect, output } from "@angular/core";

@Directive({
    selector: '[highlight]', 
    exportAs: 'simun',
    host: {
        '[style.background]': 'bg()', 
        '(click)': 'onClick()'

    }
})
export class HighlightDirective {
    readonly host = inject<ElementRef<HTMLHeadingElement>>(ElementRef);
    readonly renderer = inject(Renderer2);
    readonly counter = signal(1);
    readonly highlight = input<string | undefined>(undefined);

    readonly thirdClick = output<string>();

    readonly bg = computed(() => this.counter() > 3  
        ? 'transparent' 
        : (this.highlight() || 'pink'));


    onClick() {
        this.counter.update(n => n + 1);
        if (this.counter() === 4) {
            this.thirdClick.emit('Third click reached!');
        }
    }

    constructor() {
        effect(() => {
            console.log('Highlight Color = ', this.highlight());
        })
    }

}
# Module 09 - Directives

## Projects

| Project | Project Description |
| --- | --- |
| [fun-with-directives](./projects/fun-with-directives/) | Explores directive selectors, host bindings and events, inputs, exports, and mouse-driven styling |

## Summary

### Directives and their hosts

We introduced a directive as a **CSS rule on steroids**: like a CSS rule, it selects elements and can affect them, but a directive can add behavior as well as change styles. An element matched by a directive is its **host**.

Angular creates a separate directive instance for each matching host. We demonstrated this by logging from the directive's constructor and seeing a log for each selected element:

```ts
@Directive({ selector: '[highlight]' })
export class HighlightDirective {
  constructor() {
    console.log('Highlight directive created');
  }
}
```

### Directive selectors

Directives are not limited to attribute selectors. Angular supports a subset of CSS selectors, including element names, classes, attributes, and combinations of these. For example, `[highlight]` selects hosts with a `highlight` attribute, while `img` selects image elements.

Selector matching is performed against the template at compile time; adding a matching attribute or class later does not dynamically create a directive. The directive must also be available to the template, for example by importing it into a standalone component.

### Accessing and changing the host

We explored three ways to affect a directive's host, progressing from direct DOM access to declarative host bindings.

#### Direct DOM access

A directive can inject `ElementRef` to get a reference to its host. Its `nativeElement` gives access to the underlying element:

```ts
readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

// An imperative example, not the preferred approach:
this.host.nativeElement.style.background = 'pink';
```

Direct DOM manipulation ties the code to browser APIs, which can be a problem in other rendering environments such as server-side rendering. It also bypasses Angular's normal binding and sanitization mechanisms, can create security risks when handling untrusted values, and can conflict with Angular's own updates.

#### Renderer2

We also injected `Renderer2` and used it to change the host through Angular's rendering API:

```ts
readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
readonly renderer = inject(Renderer2);

this.renderer.setStyle(this.host.nativeElement, 'background', 'pink');
```

This avoids calling the DOM API directly and uses a rendering abstraction, but it is still an imperative update that we must coordinate ourselves. `Renderer2` does not automatically make unsafe values safe.

#### Host bindings and events

The preferred approach for this example is to declare bindings in the directive's **`host`** metadata. Angular manages the updates and event listener:

```ts
@Directive({
  selector: '[highlight]',
  host: {
    '[style.background]': 'bg()',
    '(click)': 'onClick()'
  }
})
export class HighlightDirective {
  readonly counter = signal(1);
  readonly highlight = input<string | undefined>(undefined);

  readonly bg = computed(() => this.counter() > 3
    ? 'transparent'
    : (this.highlight() || 'pink'));

  onClick() {
    this.counter.update(n => n + 1);
  }
}
```

Here the background follows a computed signal, and clicks on the host call the directive's handler. In the project, the directive also exposes a `thirdClick` output when the third click is reached.

### Directive inputs and the host

A directive can declare inputs just like a component. An input is a way to ask Angular for a value supplied on the **host**; it is not an attribute exclusively owned by one directive or component. If a component and a directive on the same host both declare an input with the same public name, Angular can supply that value to both.

For example, if both the component and the directive declare a `color` input, they can both receive `yellow` from the same host:

```html
<app-blank highlight color="yellow" />
```

This illustrates shared input names; in the final project the component declares `color`, while the highlight directive declares `highlight`.

We also used the same name for a selector and an input:

```ts
@Directive({ selector: '[highlight]' })
export class HighlightDirective {
  readonly highlight = input<string | undefined>(undefined);
}
```

```html
<h2 highlight="yellow">Getting started</h2>
```

These are **two separate mechanisms**: `[highlight]` selects the host, while the `highlight` input receives its value. The final directive uses that value as the background color, falling back to pink when no color is supplied.

### An image tooltip directive

To reinforce that a directive selects a host and receives values from it, we wrote a directive that selects every `img` in the template. It receives the image's `src` as an input and binds the host's `title` attribute to it, so hovering over an image shows its source URL:

```ts
@Directive({
  selector: 'img',
  host: {
    '[attr.title]': 'src()'
  }
})
export class ImageTooltipDirective {
  readonly src = input('');
}
```

The project demonstrates this with static `src` attributes. An input named `src` also has implications for property bindings such as `[src]`, because Angular matches the binding to the directive input.

### Exporting a directive for template references

A host can have multiple directives and a component. An ordinary template reference points to the component instance when there is one, or otherwise to the DOM element. To refer to a particular directive instead, we give it an **`exportAs`** name:

```ts
@Directive({
  selector: '[highlight]',
  exportAs: 'simun',
  // ...
})
export class HighlightDirective {
  // ...
}
```

```html
<app-blank #blanky="simun" highlight="yellow" />
```

Now `blanky` refers to the `HighlightDirective` instance, not the `Blank` component. It can be passed to a method such as the project's `reset(blanky)`, which resets the directive's counter.

### Components are directives with templates

We illustrated the relationship between components and directives with an unusual component whose selector is the standard `button` element:

```ts
@Component({
  selector: 'button',
  templateUrl: './crazy-button.html'
})
export class CrazyButton {}
```

A component is a directive with a template: its host remains the button, and Angular renders the component template inside it. The example uses **content projection** to include the original content in that template:

```html
** <ng-content /> **
```

For example, `<button>Hello</button>` is displayed with `Hello` surrounded by `**`. This is a demonstration of how components work, not a recommendation to replace every button in an application.

### Mouse position as CSS custom properties

We finished with a directive that listens for mouse movement, stores the coordinates in signals, and binds them to CSS custom properties on its host:

```ts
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
```

The host's CSS can consume those properties to create a mouse-driven effect:

```css
.special {
  background: radial-gradient(circle at var(--mouse-x) var(--mouse-y), white, black);
}
```

The example uses `clientX` and `clientY`, which are relative to the viewport, not the host element. The directive supplies the data; CSS decides how to use it.

# Module 07 - Dependency Injection

## Projects

| Project | Project Description |
| --- | --- |
| [fun-with-di](./projects/fun-with-di/) | Explores the DI participants, injector hierarchy, provider types, injection tokens, and injection contexts |
| [advanced-di](./projects/advanced-di/) | Explores multi providers, app initializers, router environment injectors, custom provide functions, and loading configuration before bootstrap |

## Summary

### The four participants of DI

We learned that every dependency injection scenario involves four participants:

* **Consumer** - the code that needs a dependency (a component, a service, or a plain function).
* **Token** - the key under which the dependency is requested (a class or an `InjectionToken`).
* **Injector** - the registry that resolves tokens into instances and caches them.
* **Provider** - the recipe that tells the injector *how* to create the value for a token.

### The hierarchy of injectors

We learned that injectors form a **hierarchy** - from the root (environment) injector down through element injectors created by components. When a token is requested, Angular searches the current component's injector first and climbs up the tree until the root.

We demonstrated this in *fun-with-di* with the `Group` component, which provides `AdditionService` at the component level:

```ts
@Component({
  imports: [Calc],
  selector: 'app-group',
  ...
  providers: [AdditionService]
})
export class Group {}
```

Each service instance exposed a random `id`, so we could see in the UI that all `Calc` components inside the same `Group` share one `AdditionService` instance, each `Group` gets its *own* instance, and a `Calc` outside any group falls back to the instance from the root injector.

### Providing multiple classes on the same token

We saw that a token and the class that implements it are two separate things. Using the provider's `provide` / `useClass` / `useExisting` options, we registered both a correct and an intentionally wrong implementation, and even aliased one token to the other so both injections return the *same* instance:

```ts
providers: [
  {
    provide: WrongAdditionService,
    useClass: WrongAdditionService,
  },
  {
    provide: AdditionService,
    useExisting: WrongAdditionService,
  },
]
```

### The @Service and @Injectable decorators

We learned that a class provided explicitly does not need any decorator - `AdditionService` and `WrongAdditionService` are plain classes. A class that should register itself in the root injector uses a decorator instead. We used the `@Service` decorator (the modern form of `@Injectable({ providedIn: 'root' })`):

```ts
@Service()
export class HistoryService {
  readonly entries = signal<string[]>([]);
  readonly prefix = inject(PREFIX);

  audit(entry: string) {
    const line = `${this.prefix()} ${entry}`;
    this.entries.update(entries => [...entries, line]);
  }
}
```

### The four types of providers

We learned the four provider recipes an injector can use:

* **`useClass`** - instantiate a class.
* **`useValue`** - use a ready-made value as is.
* **`useExisting`** - alias: resolve another token and reuse its instance.
* **`useFactory`** - run a factory function to produce the value.

### Injection tokens

Interfaces disappear at runtime, so they cannot serve as tokens. We learned to create an **`InjectionToken`** - a runtime object that carries the dependency's type - and provide values for it:

```ts
export interface Adder {
  readonly id: number;
  add(a: number, b: number): number;
}

export const ADDER = new InjectionToken<Adder>('ADDER');
```

In *fun-with-di* we used a `PREFIX` token holding a function that stamps every audit line:

```ts
export const PREFIX = new InjectionToken<() => string>('PREFIX');

// in app.config.ts
{
  provide: PREFIX,
  useValue: () => `${new Date().toISOString()} DEBUG:`,
}
```

### The inject function and the injection context

We learned the **`inject`** function, which asks the current injector for a dependency. It only works inside an **injection context** - code that runs while Angular knows which injector is "current": constructors and field initializers of components and services, provider factories, and app initializers.

Because plain utility functions called from a constructor run in the injection context too, we could write a reusable `startCounter` helper that injects `DestroyRef` to clean up after itself:

```ts
export function startCounter(action: () => void) {
  const onDestroy = inject(DestroyRef);
  const id = setInterval(action, 2000);
  onDestroy.onDestroy(() => clearInterval(id));
}
```

The `TimerPresenter` component simply calls it from its constructor, and the interval is cleared automatically when the component is destroyed.

### Simulating an injection context with runInInjectionContext

Event handlers run *outside* any injection context, so calling `inject` there throws. We learned to capture the component's `Injector` and recreate an injection context on demand with **`runInInjectionContext`**:

```ts
export class Calc {
  readonly injector = inject(Injector);
  readonly additionService = inject(AdditionService);
  readonly result = signal(0);

  add(a: number, b: number) {
    runInInjectionContext(this.injector, () => {
      const prefix = inject(PREFIX);
      console.log('the prefix is', prefix());
      const res = this.additionService.add(a, b);
      this.result.set(res);
    });
  }
}
```

### Multi providers

Normally a second provider for the same token *replaces* the first. With **`multi: true`**, each provider *contributes* one value and the injector resolves the token to an **array** of all contributions:

```ts
const MY_NUMBERS = new InjectionToken<number[]>('MY_NUMBERS');

export function numberProvides(...nums: number[]): Provider[] {
  return nums.map(num => ({
    provide: MY_NUMBERS,
    useValue: num,
    multi: true
  }))
}
```

Multi providers are exactly what features like app initializers need - many independent parts of the application registering under one well-known token.

### APP_INITIALIZER and provideAppInitializer

We learned about **app initializers** - functions that run during bootstrap, before the application becomes available. The classic way is a multi provider on the `APP_INITIALIZER` token; the modern way is **`provideAppInitializer`**, and we registered more than one. When an initializer returns a promise, Angular waits for it before finishing bootstrap:

```ts
provideAppInitializer(stam),
provideAppInitializer(stam2),
```

We also saw that **app initializers run in an injection context**, so they can inject dependencies directly:

```ts
async function stam() {
  const myNums = injectNumbers();
  console.log('My numbers:', myNums);
  await new Promise((resolve) => setTimeout(resolve, 5000));
  console.log('Boker Tov');
}
```

### Router environment injectors

We learned that the router can create **environment injectors** per route: a route's `providers` array creates a child environment injector that applies to the route and all its children. In *advanced-di*, route `a` contributes extra numbers that its children see, while route `b` sees only the root values:

```ts
export const routes: Routes = [
  {
    path: 'a',
    component: App,
    providers: [
      provideNumbers(7, 8)
    ],
    children: [
      { path: 'x', component: App },
      { path: 'y', component: App }
    ]
  },
  { path: 'b', component: App }
];
```

### Creating our own provide function: the provideX / injectX pattern

Following the style of Angular's own `provideRouter` and `provideAppInitializer`, we learned to wrap our DI plumbing in a **pair of functions** - `provideX`, which registers the providers (using `makeEnvironmentProviders` so they can only be used in an environment injector), and `injectX`, which hides the token from consumers entirely:

```ts
export function provideNumbers(...nums: number[]): EnvironmentProviders {
  return makeEnvironmentProviders(
    numberProvides(...nums)
  );
}

export function injectNumbers(): number[] {
  return inject(MY_NUMBERS);
}
```

The token stays private to the file; consumers only ever see the pair:

```ts
// in app.config.ts
provideNumbers(42, 30),
provideNumbers(100),

// in a component
readonly myNumber = injectNumbers();
```

### Case study: loading configuration before bootstrap

We finished the module with a real-world scenario: the application needs configuration from `config.json` *before* it starts. This combined everything we learned:

* **Running async code before the bootstrapper**: instead of calling `bootstrapApplication` directly, `main.ts` first awaits the configuration fetch, then boots:

```ts
async function loadConfig(): Promise<Config> {
  await new Promise((resolve) => setTimeout(resolve, 3000));
  const response = await fetch('config.json');
  return await response.json() as Config;
}

async function start() {
  const config = await loadConfig();

  bootstrapApplication(App, appConfig(config))
    .catch((err) => console.error(err));
}

start();
```

* **Converting `appConfig` from a constant to a function** that takes the loaded configuration as a parameter and provides it to DI:

```ts
export function appConfig(config: Config): ApplicationConfig {
  return {
    providers: [
      ...
      provideConfig(config),
    ],
  };
}
```

* **A provide/inject pair for the configuration**, with the `Config` type derived directly from the json file:

```ts
import configData from '../../../public/config.json';

export type Config = typeof configData;

const CONFIG_TOKEN = new InjectionToken<Config>('CONFIG_TOKEN');

export function provideConfig(config: Config) {
  return makeEnvironmentProviders([
    { provide: CONFIG_TOKEN, useValue: config }
  ]);
}

export function injectConfig() {
  return inject(CONFIG_TOKEN);
}
```

* **Showing a placeholder while loading**: whatever is written inside the `<app-root>` tag in `index.html` is displayed until Angular bootstraps and replaces it, so we placed a message and a CSS spinner there:

```html
<app-root>
  <div class="place-holder">Bootstrapping Application...</div>
  <div class="spinner"></div>
</app-root>
```

* **Consuming the configuration** anywhere in the app, with full type safety:

```ts
export class App {
  readonly config = injectConfig();
}
```

```html
<h1>The language is {{ config.language }}</h1>
```

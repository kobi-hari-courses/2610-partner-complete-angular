import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders, importProvidersFrom, inject, Provider } from '@angular/core';
import { CommonModule } from '@angular/common';

const MY_NUMBERS = new InjectionToken<number[]>('MY_NUMBERS');

export function numberProvides(...nums: number[]): Provider[] {
    return nums.map(num => ({
        provide: MY_NUMBERS,
        useValue: num,
        multi: true
    }))
}

export function provideNumbers(...nums: number[]): EnvironmentProviders {
  return makeEnvironmentProviders(
    numberProvides(...nums)
  );
}

export function injectNumbers(): number[] {
  return inject(MY_NUMBERS);
}

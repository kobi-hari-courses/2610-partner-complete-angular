import { inject, InjectionToken, makeEnvironmentProviders } from "@angular/core";

import configData from '../../../public/config.json';

export type Config = typeof configData;


const CONFIG_TOKEN = new InjectionToken<Config>('CONFIG_TOKEN');

export function provideConfig(config: Config) {
    return makeEnvironmentProviders([
        {
            provide: CONFIG_TOKEN,
            useValue: config
        }
    ]);
}

export function injectConfig() {
    return inject(CONFIG_TOKEN);
}
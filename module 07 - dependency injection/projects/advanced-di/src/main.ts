import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { Config } from './app/tokens/config.token';

async function loadConfig(): Promise<Config> {
  await new Promise((resolve) => setTimeout(resolve, 3000));
  const configPromise = fetch('config.json');
  const response = await configPromise;
  const body = await response.json() as Config;
  return body;
}

async function start() {
  const config = await loadConfig();

  bootstrapApplication(App, appConfig(config))
    .catch((err) => console.error(err));
}

start();


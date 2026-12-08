import { mergeApplicationConfig } from '@angular/core';
import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, RenderMode, withRoutes } from '@angular/ssr';
import config from '../public/config.json';
import { appConfig } from './app/app.config';
import { codingCompetitionPath } from './app/app.routes';
import { App } from './app/app';
import { PRERENDER_CONFIG } from './app/config.service';

const serverConfig = mergeApplicationConfig(appConfig, {
  providers: [
    provideServerRendering(withRoutes([
      { path: codingCompetitionPath, renderMode: RenderMode.Prerender },
      { path: '**', renderMode: RenderMode.Client },
    ])),
    { provide: PRERENDER_CONFIG, useValue: config },
  ],
});

export default (context: BootstrapContext) => bootstrapApplication(App, serverConfig, context);

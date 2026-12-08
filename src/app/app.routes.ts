import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { Landing } from './landing/landing';

const codingCompetitionSlug = 'coding-competition-2nd-place';
export const codingCompetitionPath = `leadership/${codingCompetitionSlug}`;

const codingCompetitionPage = {
  pathMatch: 'full' as const,
  component: Landing,
  data: { detailSlug: codingCompetitionSlug },
  title: '2nd Place in Coding Competition | Nabeel Ahmed Jhatial',
};

export const routes: Routes = [
  { path: codingCompetitionPath, ...codingCompetitionPage },
  // GitHub Pages serves a directory index at the trailing-slash URL.
  { path: `${codingCompetitionPath}/`, ...codingCompetitionPage },
  {
    path: `${codingCompetitionPath}/index.html`,
    pathMatch: 'full',
    redirectTo: ({ queryParams, fragment }) => {
      const target = inject(Router).parseUrl(`/${codingCompetitionPath}/`);
      target.queryParams = queryParams;
      target.fragment = fragment;
      return target;
    },
  },
  { path: '', pathMatch: 'full', component: Landing, title: "Nabeel's Experience" },
  { path: '**', redirectTo: '' },
];

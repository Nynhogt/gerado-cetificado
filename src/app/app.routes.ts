import { Routes } from '@angular/router';
import { Home } from './_pages/home/home';
import { Generator } from './_pages/generator/generator';
import { Templates } from './_pages/templates/templates';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: Home },
  { path: 'generator', component: Generator },
  { path: 'templates', component: Templates }
];

import { Routes } from '@angular/router';
import { PersonaComponent } from './persona/persona';

export const routes: Routes = [
  { path: '', redirectTo: 'personas', pathMatch: 'full' },
  { path: 'personas', component: PersonaComponent }
];
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';

// Se importa PersonaService (nombre correcto de la clase del servicio)
// Persona es solo la interfaz, no es inyectable
import { PersonaService } from './persona';

describe('PersonaService', () => {
  let service: PersonaService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      // provideHttpClient es necesario porque PersonaService usa HttpClient internamente
      providers: [provideHttpClient()],
    });
    service = TestBed.inject(PersonaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

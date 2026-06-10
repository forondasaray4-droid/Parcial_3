import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PersonaService, Persona } from '../services/persona';

@Component({
  selector: 'app-persona',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './persona.html',
  styleUrl: './persona.scss'
})
export class PersonaComponent implements OnInit {
  personas: Persona[] = [];

  // Ciudad inicia vacio junto a los otros campos del formulario
  personaForm: Persona = { Nombre: '', Edad: 0, Discriminator: '', Matricula: '', Ciudad: '' };

  editandoId: number | null = null;

  // Almacena el mensaje de error cuando Ciudad no cumple la condicion minima de 15 caracteres
  errorCiudad: string = '';

  constructor(private personaService: PersonaService) {}

  ngOnInit(): void {
    this.cargarPersonas();
  }

  cargarPersonas(): void {
    this.personaService.getPersonas().subscribe(data => {
      this.personas = data;
    });
  }

  guardar(): void {
    // Validacion de Ciudad: debe tener minimo 15 caracteres, en caso de no cumplir se muestra el error y se detiene
    if (this.personaForm.Ciudad.length < 15) {
      this.errorCiudad = 'La ciudad debe tener al menos 15 caracteres.';
      return;
    }
    this.errorCiudad = ''; // Limpia el error si la validación pasa

    if (this.editandoId !== null) {
      this.personaService.updatePersona(this.editandoId, this.personaForm).subscribe(() => {
        this.cargarPersonas();
        this.limpiar();
      });
    } else {
      this.personaService.createPersona(this.personaForm).subscribe(() => {
        this.cargarPersonas();
        this.limpiar();
      });
    }
  }

  editar(persona: Persona): void {
    this.editandoId = persona.Id!;
    this.personaForm = { ...persona };
  }

  eliminar(id: number): void {
    this.personaService.deletePersona(id).subscribe(() => {
      this.cargarPersonas();
    });
  }

  limpiar(): void {
    // Ciudad se resetea a vacio junto con los demas campos y tambien se limpia el error
    this.personaForm = { Nombre: '', Edad: 0, Discriminator: '', Matricula: '', Ciudad: '' };
    this.editandoId = null;
    this.errorCiudad = '';
  }
}

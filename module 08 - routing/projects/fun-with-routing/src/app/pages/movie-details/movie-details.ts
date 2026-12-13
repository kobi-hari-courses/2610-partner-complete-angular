import { Component, computed, input, inject, numberAttribute } from '@angular/core';
import { Router } from '@angular/router';
import { MoviesService } from '../../services/movies.service';
import { Movie } from '../../models/movie.model';

@Component({
  imports: [],
  selector: 'app-movie-details',
  styleUrl: './movie-details.css',
  templateUrl: './movie-details.html',
})
export default class MovieDetails {
  readonly router = inject(Router);
  readonly ordinalNumber = input.required({
    alias: 'index', 
    transform: numberAttribute
  });

  readonly double = input.required<number>();

  readonly pi = input.required<number>();
  readonly caption = input.required<string>();

  // readonly moviesService = inject(MoviesService);

  // readonly movie = computed(() => this.moviesService.movies()[this.ordinalNumber()]);
  readonly movie = input.required<Movie>();

  gotoEdit() {
    this.router.navigate(['movies', this.ordinalNumber(), 'edit']);
  }

}

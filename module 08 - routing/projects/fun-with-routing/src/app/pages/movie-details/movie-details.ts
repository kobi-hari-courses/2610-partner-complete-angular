import { Component, computed, input, inject, numberAttribute } from '@angular/core';
import { MoviesService } from '../../services/movies.service';

@Component({
  imports: [],
  selector: 'app-movie-details',
  styleUrl: './movie-details.css',
  templateUrl: './movie-details.html',
})
export default class MovieDetails {
  readonly ordinalNumber = input.required({
    alias: 'index', 
    transform: numberAttribute
  });

  readonly moviesService = inject(MoviesService);

  readonly movie = computed(() => this.moviesService.movies()[this.ordinalNumber()]);

}

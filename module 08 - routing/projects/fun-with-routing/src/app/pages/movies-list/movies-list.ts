import { Component, computed, inject } from '@angular/core';
import { MoviesService } from '../../services/movies.service';
import { Router, RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-movies-list',
  styleUrl: './movies-list.css',
  templateUrl: './movies-list.html',
})
export default class MoviesList {
  readonly #moviesService = inject(MoviesService);
  readonly movies = this.#moviesService.movies;
  readonly router = inject(Router);

  readonly currentNavigation = this.router.currentNavigation;
  readonly isCurrentNavigationNull = computed(() => this.currentNavigation() === null);

  gotoMovie(index: number) {
    this.router.navigate(['movies', index]);

  }

}

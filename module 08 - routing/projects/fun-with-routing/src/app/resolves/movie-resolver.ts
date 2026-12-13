import { ResolveFn } from "@angular/router";
import { Movie } from "../models/movie.model";
import { MoviesService } from "../services/movies.service";
import { inject } from "@angular/core";

export const movieResolver: ResolveFn<Movie> = async (route, state) => {
    const index = Number(route.params['index']);
    const movieService = inject(MoviesService);
    await new Promise(resolve => setTimeout(resolve, 3000));

    const movie = movieService.movies()[index];
    return movie;       
}
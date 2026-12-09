import { Service, signal } from "@angular/core";
import { ALL_MOVIES } from "../data/all-movies";

@Service()
export class MoviesService {
    readonly #movies = signal(ALL_MOVIES);

    readonly movies = this.#movies.asReadonly();

}
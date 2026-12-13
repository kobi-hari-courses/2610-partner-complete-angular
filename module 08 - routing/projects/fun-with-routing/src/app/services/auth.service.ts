import { Service, signal } from "@angular/core";

@Service()
export class AuthService {
    readonly #isLoggedIn = signal(false);
    readonly isLoggedIn = this.#isLoggedIn.asReadonly();

    login() {
        this.#isLoggedIn.set(true);
    }

    logout() {
        this.#isLoggedIn.set(false);
    }
}
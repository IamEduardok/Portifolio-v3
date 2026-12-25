import { Component, signal } from '@angular/core';
import { projects } from './projects';

@Component({
  selector: 'app-project-desktop',
  template: `
    <div class="monitor-case">
      <aside class="password-note">Senha<br><strong>{{ password }}</strong></aside>
      <div class="monitor-glass">
      @if (!unlocked()) {
        <form class="pixel-login" (submit)="login($event, entry)">
          <span class="login-flower" aria-hidden="true">✿</span>
          <h3>Eduardo</h3>
          <label for="pc-password">Senha do computador</label>
          <div><input #entry id="pc-password" type="password" autocomplete="off" required
            [attr.aria-invalid]="invalid()" (input)="invalid.set(false)">
            <button type="submit" aria-label="Entrar">➜</button></div>
          @if (invalid()) { <p role="alert">Confira a senha no post-it.</p> }
        </form>
      } @else {
    <div class="project-desktop">
      <ul class="desktop-folders" aria-label="Pastas de projetos">
        @for (project of projects; track project.name) {
          <li>
            <button type="button" class="desktop-folder" [attr.aria-expanded]="selected() === project"
              (click)="open(project, $event)">
              <span class="folder-icon" aria-hidden="true"></span>
              <span>{{ project.name }}</span>
            </button>
          </li>
        }
      </ul>

      @if (selected(); as project) {
        <article class="desktop-window" aria-labelledby="project-name">
          <header>
            <h3 id="project-name">{{ project.name }}</h3>
            <button type="button" class="desktop-close" aria-label="Fechar pasta" (click)="close()">×</button>
          </header>
          <div class="desktop-file">
            <p>{{ project.summary }}</p>
            <ul>
              @for (highlight of project.highlights; track highlight) {
                <li>{{ highlight }}</li>
              }
            </ul>
            <p class="project-stack">{{ project.stack.join(' · ') }}</p>
            <a [href]="project.repository" target="_blank" rel="noopener noreferrer">Ver código no GitHub ↗</a>
          </div>
        </article>
      }
    </div>
    <footer class="desktop-taskbar">
      <span>{{ projects.length }} pastas</span>
      <span role="status">{{ selected()?.name ?? '' }}</span>
    </footer>
      }
      </div>
    </div>
  `,
})
export class ProjectDesktop {
  readonly password = 'madrugada';
  readonly invalid = signal(false);
  readonly unlocked = signal(false);

  login(event: Event, input: HTMLInputElement): void {
    event.preventDefault();
    if (input.value === this.password) {
      this.unlocked.set(true);
    } else {
      this.invalid.set(true);
      input.select();
    }
  }
  readonly projects = projects;
  readonly selected = signal<typeof projects[number] | undefined>(undefined);
  private opener?: HTMLButtonElement;

  open(project: typeof projects[number], event: Event): void {
    this.opener = event.currentTarget as HTMLButtonElement;
    this.selected.set(project);
  }

  close(): void {
    this.selected.set(undefined);
    this.opener?.focus();
  }
}

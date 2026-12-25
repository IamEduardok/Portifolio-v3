import { Component, signal } from '@angular/core';
import { projects } from './projects';

@Component({
  selector: 'app-project-desktop',
  template: `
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
  `,
})
export class ProjectDesktop {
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

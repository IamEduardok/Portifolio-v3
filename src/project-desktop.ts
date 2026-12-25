import { Component, OnDestroy, signal } from '@angular/core';
import { projects } from './projects';
import { ResumeFile } from './resume-file';

@Component({
  selector: 'app-project-desktop',
  imports: [ResumeFile],
  template: `
    <div class="monitor-case">
      <aside class="password-note">Senha<br><strong>{{ password }}</strong></aside>
      <div class="monitor-glass">
      @if (!unlocked()) {
        <form class="pixel-login" (submit)="login($event, entry)">
          <span class="login-flower" aria-hidden="true"></span>
          <h3>Eduardo</h3>
          <label for="pc-password">Senha do computador</label>
          <div><input #entry id="pc-password" type="password" autocomplete="off" required
            [attr.aria-invalid]="invalid()" (input)="invalid.set(false)">
            <button type="submit" aria-label="Entrar">➜</button></div>
          @if (invalid()) { <p role="alert">Confira a senha no post-it.</p> }
        </form>
      } @else {
    <div class="project-desktop">
      <div [hidden]="browserState() === 'open'">
      <ul class="desktop-folders" [hidden]="resumeOpen()" aria-label="Aplicativos e pastas de projetos">
        <li><button type="button" class="desktop-folder" (click)="openBrowser($event)">
          <span class="chrome-icon" aria-hidden="true"></span><span>Google Chrome</span>
        </button></li>
        <li><a class="desktop-folder github-shortcut" href="https://github.com/IamEduardok"
          target="_blank" rel="noopener noreferrer" aria-label="Abrir GitHub de Eduardo em nova aba">
          <img src="assets/github-pixel.svg" alt="" width="35" height="35"><span>GitHub</span>
        </a></li>
        <li><a class="desktop-folder github-shortcut" href="https://www.linkedin.com/in/imjose-eduardo/"
          target="_blank" rel="noopener noreferrer" aria-label="Abrir LinkedIn de Eduardo em nova aba">
          <img src="assets/linkedin-pixel.svg" alt="" width="35" height="35"><span>LinkedIn</span>
        </a></li>
        <li><button type="button" class="desktop-folder" #resumeShortcut [attr.aria-expanded]="resumeOpen()"
          (click)="openResume()">
          <img src="assets/resume-pixel.svg" alt="" width="35" height="35"><span>Currículo</span>
        </button></li>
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

      @if (resumeOpen()) {
        <article class="portfolio-browser" aria-labelledby="resume-name">
          <header><strong id="resume-name">Currículo</strong>
            <button type="button" aria-label="Fechar currículo"
              (click)="closeResume(resumeShortcut)">×</button>
          </header>
          <div class="resume-reader" tabindex="0" role="region" aria-label="Leitura do currículo">
            <app-resume-file />
          </div>
        </article>
      }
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
      @if (browserState() !== 'closed') {
        <article class="portfolio-browser" [hidden]="browserState() !== 'open'" aria-label="Google Chrome">
          <header><span class="chrome-icon small" aria-hidden="true"></span><strong>Portfólio de Eduardo</strong>
            <button type="button" aria-label="Minimizar navegador" (click)="hideBrowser('minimized')">−</button>
            <button type="button" aria-label="Fechar navegador" (click)="hideBrowser('closed')">×</button>
          </header>
          <iframe src="assets/portfolio-v2/index.html" title="Portfólio de José Eduardo"></iframe>
        </article>
      }
    </div>
    <footer class="desktop-taskbar">
      <button class="task-home" type="button" (click)="showDesktop()" aria-label="Mostrar área de trabalho"
        title="Mostrar área de trabalho"><img src="assets/windows-pixel.svg" alt="" width="24" height="24"></button>
      <button #chromeTask class="task-app" type="button" (click)="toggleBrowser($event)"
        [attr.aria-pressed]="browserState() === 'open'" aria-label="Google Chrome">
        <span class="chrome-icon small" aria-hidden="true"></span> Chrome
      </button>
      <span class="task-status" role="status">{{ browserState() === 'open' ? 'Portfólio' : resumeOpen() ? 'Currículo' : selected()?.name }}</span>
      <time>{{ clock() }}</time>
    </footer>
      }
      </div>
    </div>
  `,
})
export class ProjectDesktop implements OnDestroy {
  readonly resumeOpen = signal(false);

  closeResume(shortcut: HTMLButtonElement): void {
    this.resumeOpen.set(false);
    requestAnimationFrame(() => shortcut.focus());
  }

  openResume(): void {
    this.selected.set(undefined);
    this.resumeOpen.set(true);
  }
  readonly browserState = signal<'closed' | 'open' | 'minimized'>('closed');
  private readonly formatter = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
  readonly clock = signal(this.formatter.format(new Date()));
  private readonly timer = window.setInterval(() => this.clock.set(this.formatter.format(new Date())), 15000);
  private browserOpener?: HTMLElement;

  ngOnDestroy(): void { window.clearInterval(this.timer); }

  openBrowser(event: Event): void {
    this.browserOpener = event.currentTarget as HTMLElement;
    this.browserState.set('open');
  }

  hideBrowser(state: 'minimized' | 'closed'): void {
    this.browserState.set(state);
    requestAnimationFrame(() => this.browserOpener?.focus());
  }

  toggleBrowser(event: Event): void {
    if (this.browserState() === 'open') this.browserState.set('minimized');
    else this.openBrowser(event);
  }

  showDesktop(): void {
    this.resumeOpen.set(false);
    if (this.browserState() === 'open') this.browserState.set('minimized');
    this.selected.set(undefined);
  }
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
    this.resumeOpen.set(false);
    this.opener = event.currentTarget as HTMLButtonElement;
    this.selected.set(project);
  }

  close(): void {
    this.selected.set(undefined);
    this.opener?.focus();
  }
}

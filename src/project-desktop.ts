import { Component, ElementRef, OnDestroy, signal, viewChild } from '@angular/core';
import { projects } from './projects';
import { ResumeFile } from './resume-file';
import { DesktopIconGrid } from './desktop-icon-grid';

@Component({
  selector: 'app-project-desktop',
  imports: [ResumeFile, DesktopIconGrid],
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
      <div [hidden]="browserState() === 'open' || demoOpen()">
      <ul appDesktopIconGrid class="desktop-folders" [hidden]="resumeOpen()" aria-label="Aplicativos e pastas de projetos">
        @if (!projectsOnly()) {
        <li data-desktop-icon="mediapipe"><button #demoShortcut type="button" class="desktop-folder" (click)="openDemo()">
          <span class="demo-icon" aria-hidden="true">✋</span><span>MediaPipe</span>
        </button></li>
        <li data-desktop-icon="chrome"><button type="button" class="desktop-folder" (click)="openBrowser($event)">
          <span class="chrome-icon" aria-hidden="true"></span><span>Google Chrome</span>
        </button></li>
        <li data-desktop-icon="github"><a class="desktop-folder github-shortcut" href="https://github.com/IamEduardok"
          target="_blank" rel="noopener noreferrer" aria-label="Abrir GitHub de Eduardo em nova aba">
          <img src="assets/github-pixel.svg" alt="" width="35" height="35"><span>GitHub</span>
        </a></li>
        <li data-desktop-icon="linkedin"><a class="desktop-folder github-shortcut" href="https://www.linkedin.com/in/imjose-eduardo/"
          target="_blank" rel="noopener noreferrer" aria-label="Abrir LinkedIn de Eduardo em nova aba">
          <img src="assets/linkedin-pixel.svg" alt="" width="35" height="35"><span>LinkedIn</span>
        </a></li>
        <li data-desktop-icon="curriculo"><button type="button" class="desktop-folder" #resumeShortcut [attr.aria-expanded]="resumeOpen()"
          (click)="openResume()">
          <img src="assets/resume-pixel.svg" alt="" width="35" height="35"><span>Currículo</span>
        </button></li>
        }
        @for (project of projects; track project.name) {
          <li [attr.data-desktop-icon]="project.repository">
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
              (click)="closeResume(startButton)">×</button>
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
      @if (demoOpen()) {
        <article class="portfolio-browser mediapipe-window" aria-label="MediaPipe">
          <iframe src="assets/mediapipe/index.html" title="Interface Espacial do MediaPipe" allow="camera"></iframe>
          <button type="button" aria-label="Fechar MediaPipe" (click)="closeDemo()">×</button>
        </article>
      }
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
      <div class="start-anchor" (keydown.escape)="dismissStart($event, startButton)"
        (focusout)="leaveStart($event)">
        <button #startButton class="task-home" type="button" (click)="startOpen.set(!startOpen())"
          [attr.aria-expanded]="startOpen()" aria-controls="start-links" aria-label="Menu Iniciar"
          title="Iniciar"><img src="assets/windows-pixel.svg" alt="" width="24" height="24"></button>
        @if (startOpen()) {
          <div class="start-dismiss" (click)="startOpen.set(false)" aria-hidden="true"></div>
        }
        <nav id="start-links" class="start-links" aria-label="Iniciar" [hidden]="!startOpen()">
          <strong>Iniciar</strong>
          <button type="button" (click)="startOpen.set(false); openBrowser($event, startButton)"><span class="chrome-icon small"></span>Chrome</button>
          <button type="button" (click)="openDemo(); startButton.focus()"><span aria-hidden="true">✋</span>MediaPipe</button>
          <button type="button" (click)="showDesktop(); projectsOnly.set(true); startButton.focus()"><span class="folder-icon"></span>Projetos</button>
          <button type="button" (click)="showDesktop(); openResume(); startButton.focus()"><img src="assets/resume-pixel.svg" alt="">Currículo</button>
          <a href="https://github.com/IamEduardok" target="_blank" rel="noopener noreferrer" (click)="startOpen.set(false); startButton.focus()"><img src="assets/github-pixel.svg" alt="">GitHub</a>
          <a href="https://www.linkedin.com/in/imjose-eduardo/" target="_blank" rel="noopener noreferrer" (click)="startOpen.set(false); startButton.focus()"><img src="assets/linkedin-pixel.svg" alt="">LinkedIn</a>
          <button type="button" (click)="showDesktop(); startButton.focus()">Área de trabalho</button>
        </nav>
      </div>
      <button #chromeTask class="task-app" type="button" (click)="toggleBrowser($event)"
        [attr.aria-pressed]="browserState() === 'open'" aria-label="Google Chrome">
        <span class="chrome-icon small" aria-hidden="true"></span> Chrome
      </button>
      <span class="task-status" role="status">{{ demoOpen() ? 'MediaPipe' : browserState() === 'open' ? 'Portfólio' : resumeOpen() ? 'Currículo' : selected()?.name }}</span>
      <time>{{ clock() }}</time>
    </footer>
      }
      </div>
    </div>
  `,
})
export class ProjectDesktop implements OnDestroy {
  readonly demoOpen = signal(false);
  private readonly demoShortcut = viewChild<ElementRef<HTMLButtonElement>>('demoShortcut');

  openDemo(): void {
    this.showDesktop();
    this.demoOpen.set(true);
  }

  closeDemo(): void {
    this.demoOpen.set(false);
    requestAnimationFrame(() => this.demoShortcut()?.nativeElement.focus());
  }
  readonly startOpen = signal(false);
  readonly projectsOnly = signal(false);

  dismissStart(event: Event, button: HTMLButtonElement): void {
    if (!this.startOpen()) return;
    event.preventDefault();
    event.stopPropagation();
    this.startOpen.set(false);
    button.focus();
  }

  leaveStart(event: FocusEvent): void {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) this.startOpen.set(false);
  }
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

  openBrowser(event: Event, opener = event.currentTarget as HTMLElement): void {
    this.demoOpen.set(false);
    this.browserOpener = opener;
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
    this.demoOpen.set(false);
    this.startOpen.set(false);
    this.projectsOnly.set(false);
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

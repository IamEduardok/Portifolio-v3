import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, inject, OnDestroy, signal, viewChild } from '@angular/core';
import { drawAvatar, type Direction } from './avatar';
import { ProjectDesktop } from './project-desktop';
import { AboutBook } from './about-book';
import { ContactRadio } from './contact-radio';
import { IntroDialogue } from './intro-dialogue';
import { ExperienceBoard } from './experience-board';
import { WorkshopCat } from './workshop-cat';

const sections = [
  { id: 'projects', title: 'Projetos', object: 'Computador', x: 22, y: 35, approachX: 24 },
  { id: 'experience', title: 'Experiência', object: 'Quadro de entregas', x: 37.8, y: 18.2, approachX: 41 },
  { id: 'about', title: 'Sobre mim', object: 'Caderno', x: 59.5, y: 36, approachX: 59.5 },
  { id: 'contact', title: 'Contato', object: 'Rádio', x: 80.5, y: 35, approachX: 80.5 },
] as const;
type Section = typeof sections[number];

const start = { x: 49, y: 80 };
const keys = new Map<string, Direction>([
  ['arrowleft', 'left'], ['a', 'left'],
  ['arrowright', 'right'], ['d', 'right'],
  ['arrowup', 'up'], ['w', 'up'],
  ['arrowdown', 'down'], ['s', 'down'],
]);

@Component({
  selector: 'app-workshop',
  templateUrl: './workshop.html',
  imports: [ProjectDesktop, AboutBook, ContactRadio, IntroDialogue, ExperienceBoard, WorkshopCat],
  host: {
    '(document:keydown)': 'onKeyDown($event)',
    '(document:keyup)': 'onKeyUp($event)',
    '(document:visibilitychange)': 'clearMovement()',
    '(window:blur)': 'clearMovement()',
  },
})
export class Workshop implements AfterViewInit, OnDestroy {
  private readonly intro = viewChild.required(IntroDialogue);
  readonly sections = sections;
  readonly controls: ReadonlyArray<{ direction: Direction; label: string; icon: string }> = [
    { direction: 'left', label: 'Andar para a esquerda', icon: '←' },
    { direction: 'up', label: 'Andar para cima', icon: '↑' },
    { direction: 'down', label: 'Andar para baixo', icon: '↓' },
    { direction: 'right', label: 'Andar para a direita', icon: '→' },
  ];
  readonly raindrops = Array.from({ length: 32 }, (_, index) => ({
    x: 1 + index * 3.07 + index % 3 * 0.42,
    length: 2 + (index * 7 % 13) / 2,
    opacity: 0.28 + (index * 5 % 7) * 0.08,
    duration: 0.63 + (index * 11 % 17) * 0.031,
    delay: -(index * 13 % 29) * 0.057,
  }));

  readonly position = signal(start);
  readonly hasEntered = signal(false);
  readonly activeSection = signal<Section | undefined>(undefined);
  readonly nearby = signal<Section | undefined>(undefined);
  private readonly room = viewChild.required<ElementRef<HTMLElement>>('room');
  private readonly panel = viewChild.required<ElementRef<HTMLDialogElement>>('panel');
  private readonly boardPreview = viewChild.required<ElementRef<HTMLElement>>('boardPreview');
  private readonly sprite = viewChild.required<ElementRef<HTMLCanvasElement>>('sprite');
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly heldKeys = new Map<string, Direction>();
  private readonly pointers = new Map<number, Direction>();
  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  private context: CanvasRenderingContext2D | null = null;
  private trigger?: HTMLElement;
  private facing: Direction = 'down';
  private stride = 0;
  private previousFrame = 0;
  private frameId?: number;
  private boardZoom?: Animation;

  ngAfterViewInit(): void {
    this.context = this.sprite().nativeElement.getContext('2d');
    this.paint();
  }

  ngOnDestroy(): void {
    this.clearMovement();
    this.boardZoom?.cancel();
  }

  openSection(section: Section, event: Event): void {
    this.showSection(section, event.currentTarget as HTMLElement);
  }

  private showSection(section: Section, trigger: HTMLElement): void {
    const panel = this.panel().nativeElement;
    if (panel.open) return;
    this.clearMovement();
    this.trigger = trigger;
    this.activeSection.set(section);
    const preview = section.id === 'experience' ? this.boardPreview().nativeElement.getBoundingClientRect() : undefined;
    if (preview) this.changeDetector.detectChanges();
    panel.showModal();
    if (!preview || this.reducedMotion.matches) return;

    const bounds = panel.getBoundingClientRect();
    const x = preview.x + preview.width / 2 - (bounds.x + bounds.width / 2);
    const y = preview.y + preview.height / 2 - (bounds.y + bounds.height / 2);
    const scale = preview.width / bounds.width;
    this.boardZoom = panel.animate(
      [{ transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity: 0.65 },
        { transform: 'none', opacity: 1 }],
      { duration: 260, easing: 'cubic-bezier(.2,.75,.25,1)' },
    );
  }

  restoreFocus(): void {
    if (this.panel().nativeElement.open) return;
    this.boardZoom?.cancel();
    this.boardZoom = undefined;
    this.activeSection.set(undefined);
    this.trigger?.focus({ preventScroll: true });
    this.trigger = undefined;
  }

  closePanel(): void {
    this.panel().nativeElement.close();
    this.restoreFocus();
  }

  closeOnBackdrop(event: MouseEvent): void {
    const panel = this.panel().nativeElement;
    if (event.target !== panel) return;
    if (this.activeSection()?.id === 'experience') {
      this.closePanel();
      return;
    }
    const bounds = panel.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      this.closePanel();
    }
  }

  onKeyDown(event: KeyboardEvent): void {
    if (this.intro().active() || this.panel().nativeElement.open || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    const direction = keys.get(key);
    if (direction) {
      event.preventDefault();
      this.heldKeys.set(key, direction);
      this.startMovement();
      return;
    }

    const room = this.room().nativeElement;
    const section = this.nearby();
    if (section && !event.repeat && (key === 'e' || key === 'enter' && event.target === room)) {
      event.preventDefault();
      this.showSection(section, room);
    }
  }

  onKeyUp(event: KeyboardEvent): void {
    this.heldKeys.delete(event.key.toLowerCase());
  }

  pressPointer(event: PointerEvent, direction: Direction): void {
    if (event.button !== 0) return;
    (event.currentTarget as HTMLButtonElement).setPointerCapture(event.pointerId);
    this.pointers.set(event.pointerId, direction);
    this.move(0.045);
    this.startMovement();
  }

  releasePointer(event: PointerEvent): void {
    this.pointers.delete(event.pointerId);
  }

  activateControl(event: MouseEvent, direction: Direction): void {
    if (event.detail !== 0) return;
    this.move(0.1, [direction]);
    if (!this.heldKeys.size && !this.pointers.size) {
      this.stride = 0;
      this.paint();
    }
  }

  reset(): void {
    this.clearMovement();
    this.facing = 'down';
    this.position.set(start);
    this.nearby.set(undefined);
    this.paint();
    this.room().nativeElement.focus({ preventScroll: true });
  }

  clearMovement(): void {
    this.heldKeys.clear();
    this.pointers.clear();
    if (this.frameId !== undefined) cancelAnimationFrame(this.frameId);
    this.frameId = undefined;
    this.stride = 0;
    this.paint();
  }

  private startMovement(): void {
    if (this.frameId !== undefined) return;
    this.previousFrame = performance.now();
    this.frameId = requestAnimationFrame(this.frame);
  }

  private readonly frame = (now: number): void => {
    this.frameId = undefined;
    if (!this.heldKeys.size && !this.pointers.size) {
      this.stride = 0;
      this.paint();
      return;
    }
    this.move(Math.min((now - this.previousFrame) / 1000, 0.05));
    this.previousFrame = now;
    this.frameId = requestAnimationFrame(this.frame);
  };

  private move(seconds: number, directions = [...this.heldKeys.values(), ...this.pointers.values()]): void {
    const held = new Set(directions);
    const horizontal = Number(held.has('right')) - Number(held.has('left'));
    const vertical = Number(held.has('down')) - Number(held.has('up'));
    const magnitude = Math.hypot(horizontal, vertical);
    if (magnitude === 0) {
      this.stride = 0;
      this.paint();
      return;
    }
    const current = this.position();
    const distance = 21 * seconds / magnitude;
    const x = Math.max(8, Math.min(92, current.x + horizontal * distance));
    const y = Math.max(54, Math.min(94, current.y + vertical * distance * 1.5));
    if (vertical !== 0) this.facing = vertical < 0 ? 'up' : 'down';
    else this.facing = horizontal < 0 ? 'left' : 'right';

    if (x === current.x && y === current.y) {
      this.stride = 0;
    } else {
      this.stride += seconds;
      this.position.set({ x, y });
      this.nearby.set(sections.find((section) => Math.hypot(x - section.approachX, (y - 57) / 1.5) < 9));
    }
    this.paint();
  }

  private paint(): void {
    if (this.context) drawAvatar(this.context, this.facing, this.reducedMotion.matches ? 0 : this.stride);
  }
}

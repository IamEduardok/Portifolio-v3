import { AfterViewInit, Component, ElementRef, OnDestroy, output, signal, viewChild } from '@angular/core';

@Component({
  selector: 'app-intro-dialogue',
  template: `
    <dialog #box class="intro" aria-labelledby="speaker" (close)="finish()">
      <img class="portrait" src="assets/eduardo-dialogo.png" alt="Eduardo sorrindo e acenando em pixel art">
      <div class="speech">
        <h2 id="speaker">José Eduardo</h2>
        <p aria-hidden="true">{{ lines[line()].slice(0, visible()) }}<span class="cursor">▌</span></p>
        <span class="accessible" aria-live="polite">{{ lines[line()] }}</span>
        <div class="actions">
          <button class="next" type="button" autofocus (click)="advance()">{{ line() === lines.length - 1 ? 'Explorar oficina' : 'Continuar' }} ▸</button>
          <button type="button" (click)="leave()">Pular apresentação</button>
        </div>
      </div>
    </dialog>
  `,
  styleUrl: './intro-dialogue.css',
})
export class IntroDialogue implements AfterViewInit, OnDestroy {
  readonly finished = output<void>();
  readonly active = signal(true);
  readonly lines = [
    'Oi! Sou José Eduardo, desenvolvedor full stack. Esta é a minha oficina.',
    'Trabalho com Angular, Ionic, C# e .NET. Gosto de construir tanto a tela que você vê quanto a API que faz tudo funcionar.',
    'Quer ver o que já construí? Meus projetos estão no computador. No caderno eu conto minha trajetória, e no rádio você encontra meus contatos.',
  ];
  readonly line = signal(0);
  readonly visible = signal(0);
  private readonly box = viewChild.required<ElementRef<HTMLDialogElement>>('box');
  private timer?: number;

  ngAfterViewInit(): void {
    this.box().nativeElement.showModal();
    this.typeLine();
  }

  advance(): void {
    if (this.visible() < this.lines[this.line()].length) {
      window.clearInterval(this.timer);
      this.visible.set(this.lines[this.line()].length);
    } else if (this.line() === this.lines.length - 1) {
      this.leave();
    } else {
      this.line.update(n => n + 1);
      this.typeLine();
    }
  }

  private typeLine(): void {
    const length = this.lines[this.line()].length;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.visible.set(length);
      return;
    }
    this.visible.set(0);
    this.timer = window.setInterval(() => {
      this.visible.update(count => count + 1);
      if (this.visible() >= length) window.clearInterval(this.timer);
    }, 24);
  }

  leave(): void {
    this.box().nativeElement.close();
    this.finish();
  }

  finish(): void {
    if (!this.active()) return;
    window.clearInterval(this.timer);
    this.active.set(false);
    this.finished.emit();
  }

  ngOnDestroy(): void { window.clearInterval(this.timer); }
}

import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-about-book',
  template: `
    <div class="writing-desk">
      <div class="binding">
        <div class="book-spread" aria-live="polite" aria-atomic="true">
          <div class="leaf chapter">
            <span aria-hidden="true" class="ornament">✦</span>
            <h3>{{ chapters[index()].title }}</h3>
            <small>José Eduardo</small>
          </div>
          <div class="leaf prose">
            <p>{{ chapters[index()].text }}</p>
            <small>{{ index() + 1 }} / {{ chapters.length }}</small>
          </div>
        </div>
        @if (hasTurned()) {
          @for (leaf of [index()]; track leaf) {
            <div aria-hidden="true" class="turning-leaf" [class.back]="backwards()"></div>
          }
        }
      </div>
      <div class="book-controls">
        <button type="button" [disabled]="index() === 0" (click)="turn(-1)">← Anterior</button>
        <button type="button" [disabled]="index() === chapters.length - 1" (click)="turn(1)">Próxima →</button>
      </div>
    </div>
  `,
  styleUrl: './about-book.css',
})
export class AboutBook {
  readonly chapters = [
    { title: 'Quem sou', text: 'Sou José Eduardo, desenvolvedor full stack. Gosto de acompanhar uma ideia desde a primeira tela até as regras de negócio e a API que fazem tudo funcionar.' },
    { title: 'Na prática', text: 'Trabalho com Angular, Ionic, C# e .NET. Já desenvolvi interfaces e APIs para bonificações e precificação por estado, além de fluxos de cadastro, permissões e recuperação de senha.' },
    { title: 'O que me move', text: 'Quero aprofundar minha experiência com arquitetura e integrações. Nos meus projetos autorais, exploro visão computacional e interfaces interativas, como a aplicação que permite desenhar e manipular objetos 3D com as mãos.' },
  ];
  readonly index = signal(0);
  readonly backwards = signal(false);
  readonly hasTurned = signal(false);

  turn(step: -1 | 1): void {
    const next = this.index() + step;
    if (next < 0 || next >= this.chapters.length) return;
    this.backwards.set(step < 0);
    this.hasTurned.set(true);
    this.index.set(next);
  }
}

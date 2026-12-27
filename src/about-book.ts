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
            @for (paragraph of chapters[index()].paragraphs; track $index) {
              <p>{{ paragraph }}</p>
            }
            @if (chapters[index()].showHobbies) {
              <div class="hobby-icons" aria-hidden="true">
                <img src="assets/workshop-details/surfboard.png" alt="" width="36" height="36">
                <img src="assets/workshop-details/clapperboard.png" alt="" width="36" height="36">
                <img src="assets/workshop-details/cat-icon.png" alt="" width="36" height="36">
              </div>
            }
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
    {
      title: 'Quem sou',
      paragraphs: [
        'Sou José Eduardo, estudante de Engenharia de Computação e desenvolvedor full stack.',
        'Minha stack inclui Python, Java, Node.js, C#/.NET, Angular, Ionic, JavaScript, TypeScript, HTML, CSS, RxJS, Capacitor, SQL, APIs REST e Git.',
      ],
    },
    {
      title: 'Como comecei',
      paragraphs: [
        'Eu queria muito saber como se fazia um app e o que acontecia por trás dele. Fui atrás do meu primeiro curso de programação e me apaixonei.',
      ],
    },
    {
      title: 'O que faço hoje',
      paragraphs: [
        'No estágio, trabalho com APIs e interfaces. Por conta própria, desenvolvo o Storeflow, um SaaS de gestão de varejo. Aquela curiosidade sobre o que há por trás continua comigo.',
      ],
    },
    {
      title: 'Fora do código',
      paragraphs: [
        'Gosto de surfar, sou cinéfilo e gosto de gatos. Ou seja: se não estou no código, posso estar no mar ou vendo um filme.',
      ],
      showHobbies: true,
    },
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

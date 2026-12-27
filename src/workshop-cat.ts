import { Component, input, OnDestroy, signal } from '@angular/core';

@Component({
  selector: 'app-workshop-cat',
  template: `
    <button type="button" class="cat" aria-label="Acariciar o gatinho preto e branco"
      [class.is-paused]="paused()" [class.is-reacting]="reaction()" (click)="pet()">
      <span class="cat-art" aria-hidden="true">
        <span class="cat-nap"></span>
        <span class="cat-walk"></span>
        <span class="cat-alert"></span>
      </span>
      <span class="cat-mew" aria-hidden="true">{{ reaction() }}</span>
    </button>
    <span class="cat-status" role="status">{{ reaction() }}</span>
  `,
  styleUrl: './workshop-cat.css',
})
export class WorkshopCat implements OnDestroy {
  readonly paused = input(false);
  readonly reaction = signal('');
  private reactionTimer?: number;

  pet(): void {
    window.clearTimeout(this.reactionTimer);
    this.reaction.set('Miau!');
    this.reactionTimer = window.setTimeout(() => this.reaction.set(''), 1600);
  }

  ngOnDestroy(): void {
    window.clearTimeout(this.reactionTimer);
  }
}

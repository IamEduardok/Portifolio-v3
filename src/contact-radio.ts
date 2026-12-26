import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-contact-radio',
  template: `
    <div class="receiver">
      <div class="handle" aria-hidden="true"></div>
      <div class="case">
        <div class="dial" aria-hidden="true">
          <span>FM</span><i [style.left.%]="18 + index() * 32"></i><span>MHz</span>
        </div>
        <div class="console">
          <div class="speaker" aria-hidden="true"></div>
          <section class="display" aria-live="polite" aria-atomic="true">
            <small>{{ station().frequency }} MHz</small>
            <h3>{{ station().name }}</h3>
            <a [href]="station().url" [attr.target]="index() === 0 ? null : '_blank'"
              rel="noopener noreferrer">{{ station().address }}</a>
          </section>
        </div>
        <div class="tuner">
          <button type="button" (click)="tune(-1)" aria-label="Estação anterior">◀</button>
          <span>SINTONIA</span>
          <button type="button" (click)="tune(1)" aria-label="Próxima estação">▶</button>
        </div>
      </div>
    </div>
  `,
  styleUrl: './contact-radio.css',
})
export class ContactRadio {
  readonly stations = [
    { name: 'E-mail', frequency: '90,1', address: 'jeduardowork@gmail.com', url: 'mailto:jeduardowork@gmail.com' },
    { name: 'GitHub', frequency: '98,3', address: 'github.com/IamEduardok', url: 'https://github.com/IamEduardok' },
    { name: 'LinkedIn', frequency: '106,7', address: 'linkedin.com/in/imjose-eduardo', url: 'https://www.linkedin.com/in/imjose-eduardo/' },
  ];
  readonly index = signal(0);
  readonly station = computed(() => this.stations[this.index()]);

  tune(step: number): void {
    this.index.update(index => (index + step + this.stations.length) % this.stations.length);
  }
}

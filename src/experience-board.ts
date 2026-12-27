import { Component, output } from '@angular/core';

@Component({
  selector: 'app-experience-board',
  template: `
    <section class="board" aria-labelledby="board-title">
      <header class="board-header">
        <h2 id="board-title">Entregas</h2>
        <button type="button" class="board-close" aria-label="Fechar quadro de entregas"
          autofocus (click)="dismiss.emit()">×</button>
      </header>
      <div class="board-surface" role="region" aria-label="Ordens de serviço" tabindex="0">
        <ul class="orders" role="list">
          @for (order of orders; track order.icon) {
            <li class="order">
              <span class="tack" aria-hidden="true"></span>
              <div class="order-heading">
                <img [src]="'assets/experience/' + order.icon + '.png'" alt="" width="48" height="40">
                <h3>{{ order.title }}</h3>
              </div>
              <p>{{ order.summary }}</p>
              <span class="stamp">Entregue</span>
            </li>
          }
        </ul>
        <footer class="board-footer">
          <a href="assets/portfolio-v2/curriculo-jose-eduardo.pdf" target="_blank" rel="noopener">Abrir currículo</a>
        </footer>
      </div>
    </section>
  `,
  styleUrl: './experience-board.css',
})
export class ExperienceBoard {
  readonly dismiss = output<void>();

  readonly orders = [
    {
      title: 'Precificação por estado',
      summary: 'APIs e interfaces para bonificações, preços por UF e relatórios em Excel no backoffice.',
      icon: 'pricing',
    },
    {
      title: 'Permissões de usuários',
      summary: 'Fluxos de cadastro, permissões, recuperação de senha e primeiro acesso.',
      icon: 'permissions',
    },
    {
      title: 'Modernização Angular/Ionic',
      summary: 'Tipagem de contratos com TypeScript e melhorias no histórico, no carrinho e na navegação.',
      icon: 'modernization',
    },
  ];
}

import { Component } from '@angular/core';

@Component({
  selector: 'app-resume-file',
  template: `
    <div class="resume-paper">
      <h4>José Eduardo</h4>
      <p>Desenvolvedor full stack · Brasil<br><a href="https://github.com/IamEduardok" target="_blank" rel="noopener noreferrer">github.com/IamEduardok</a></p>
      <h5>Perfil</h5>
      <p>Desenvolvimento de aplicativos, sistemas de gestão e APIs com Angular, Ionic, C# e .NET.
        Experiência com integrações, regras de negócio, autenticação e evolução de sistemas em produção.</p>
      <h5>Experiência profissional</h5>
      <dl>
        <dt>Plataforma de fidelidade e precificação regional</dt>
        <dd>Desenvolvimento de APIs e interfaces para bonificações, precificação por UF e relatórios em Excel no backoffice.</dd>
        <dt>Identidade, acesso e gestão de usuários</dt>
        <dd>Implementação de fluxos de cadastro, permissões, recuperação de senha e primeiro acesso.</dd>
        <dt>Modernização de aplicação Angular/Ionic</dt>
        <dd>Tipagem de contratos com TypeScript e melhorias nos fluxos de histórico, carrinho e navegação.</dd>
      </dl>
      <h5>Projetos autorais</h5>
      <dl>
        <dt><a href="https://github.com/IamEduardok/Projeto-fila" target="_blank" rel="noopener noreferrer">Fila Já</a></dt>
        <dd>Sistema de atendimento com emissão digital de senhas e painel atualizado em tempo real via WebSocket.</dd>
        <dt><a href="https://github.com/IamEduardok/MediaPipeProjeto" target="_blank" rel="noopener noreferrer">Interface espacial controlada por gestos</a></dt>
        <dd>Aplicação desktop que interpreta movimentos das mãos e permite desenhar e manipular objetos 3D.</dd>
      </dl>
      <h5>Tecnologias</h5>
      <p>Angular, Ionic, TypeScript, C#, .NET, Entity Framework, SQL, Node.js, Python, WebSocket, MediaPipe e Electron.</p>
      <a href="assets/portfolio-v2/curriculo-jose-eduardo.pdf" download>Baixar currículo em PDF ↓</a>
    </div>
  `,
  styles: `
    .resume-paper { background: #f3e6c9; color: #263731; margin: 12px; padding: clamp(14px, 4vw, 32px);
      border: 2px solid #947f60; box-shadow: 3px 3px #665747; font: .9rem/1.6 var(--mono); }
    .resume-paper h4 { margin: 0; font-size: 1.65rem; }
    .resume-paper h5 { margin: 1.4em 0 .5em; padding-bottom: 3px; border-bottom: 2px dashed #a79c83; font-size: 1rem; }
    .resume-paper p { color: inherit; margin: .4em 0 1em; }
    dt { font-weight: bold; } dd { margin: .15em 0 1em; } a { color: #17584d; overflow-wrap: anywhere; }
  `,
})
export class ResumeFile {}

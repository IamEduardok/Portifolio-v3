export const projects = [
  {
    name: 'Interface espacial controlada por gestos',
    summary: 'Aplicação desktop experimental que transforma movimentos das mãos capturados por webcam em comandos para uma interface espacial.',
    highlights: [
      'Rastreamento local de até duas mãos em tempo real.',
      'Menu circular, desenho 2D e manipulação de objetos 3D por gestos.',
      'Comunicação entre Python e Electron por WebSocket e MJPEG.',
    ],
    stack: ['Python', 'MediaPipe', 'OpenCV', 'Electron', 'Three.js', 'WebSocket', 'SQLite'],
    repository: 'https://github.com/IamEduardok/MediaPipeProjeto',
  },
  {
    name: 'Fila Já',
    summary: 'Micro-SaaS para emitir senhas digitais, operar o atendimento e acompanhar a fila em tempo real.',
    highlights: [
      'Painel público atualizado sem recarregar a página.',
      'Algoritmo que atende preferenciais sem bloquear a fila comum.',
      'Fluxos separados para totem, atendente e painel de chamada.',
    ],
    stack: ['Node.js', 'Express', 'WebSocket', 'JWT', 'JavaScript', 'HTML/CSS'],
    repository: 'https://github.com/IamEduardok/Projeto-fila',
  },
  {
    name: 'MedConnect',
    summary: 'Modelo relacional unificado para dados clínicos, operacionais e financeiros de uma rede hospitalar.',
    highlights: [
      '20 tabelas organizadas em cinco domínios do negócio.',
      'Cobertura de prontuário, agenda, internação, farmácia, exames e faturamento.',
      'Diagrama entidade-relacionamento, scripts SQL e carga de dados.',
    ],
    stack: ['MySQL', 'SQL', 'Modelagem relacional', 'DER', 'Normalização'],
    repository: 'https://github.com/IamEduardok/ProjetoModelagemDeDados',
  },
];

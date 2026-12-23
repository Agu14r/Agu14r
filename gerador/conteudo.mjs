// Tudo o que aparece nas imagens e que você pode querer mudar está aqui.
export const USUARIO = 'Agu14r';
export const NOME = 'Maria Eduarda Aguiar';
export const FRASES = ['Estagiária de QA/QC', 'Análise e Desenvolvimento de Sistemas na Fatec'];

// Repositórios que não entram na conta de linguagens (modelos de aula, site do workshop).
export const FORA_DA_CONTA = ['Agu14r', 'connexa-equipe-07', '-connexa-equipe-07', 'Conexxa-'];

// Mapa de estudos. agora: true = estudando agora (estação piscando).
// x é a posição na linha; embaixo: true põe o nome abaixo da estação.
export const LINHAS = [
  { nome: 'Back-end', cor: '#ff5c74', y: 105, desce: 0, estacoes: [
    { nome: 'Java', x: 232 }, { nome: 'Python', x: 325 }, { nome: 'POO', x: 415 }, { nome: 'Servlets e JSP', x: 520, embaixo: true },
    { nome: 'Spring Boot', x: 640, agora: true }, { nome: 'RabbitMQ', x: 775, agora: true },
    { nome: 'Microsserviços', x: 895, agora: true, embaixo: true } ] },
  { nome: 'Web', cor: '#ffb866', y: 215, estacoes: [
    { nome: 'HTML e CSS', x: 232 }, { nome: 'JavaScript', x: 365 }, { nome: 'TypeScript', x: 510 },
    { nome: 'React', x: 640 }, { nome: 'Next.js', x: 800 } ] },
  { nome: 'Dados', cor: '#f6e6d8', y: 325, estacoes: [
    { nome: 'Modelagem', x: 232 }, { nome: 'Prisma', x: 430 }, { nome: 'MySQL', x: 640, embaixo: true },
    { nome: 'PostgreSQL', x: 800, lado: true } ] },
  { nome: 'Ferramentas', cor: '#c98bb4', y: 435, estacoes: [
    { nome: 'Git', x: 232 }, { nome: 'Docker', x: 365 }, { nome: 'Vitest', x: 510 },
    { nome: 'Playwright', x: 800, lado: true } ] },
  { nome: 'IA', cor: '#8fe3a8', y: 545, estacoes: [
    { nome: 'Copilot', x: 232 }, { nome: 'Codex', x: 335 }, { nome: 'MCP', x: 430 }, { nome: 'Agentes', x: 535 },
    { nome: 'Prompts', x: 660, agora: true }, { nome: 'Claude Code', x: 800, embaixo: true }, { nome: 'Skills', x: 910, agora: true } ] },
];
// Projetos que ligam linhas diferentes: x da conexão, linha inicial e final (contando de 0).
export const CONEXOES = [
  { nome: 'Lumie', x: 640, de: 1, ate: 2 },
  { nome: 'Navigg', x: 800, de: 1, ate: 4 },
];

// Destaque do Navigg. O produto com erro: true é o que o robô encontra.
export const NAVIGG = {
  frase: ['Um robô que descobre', 'por que a loja não vende.'],
  selo: 'em construção',
  produtos: [{ cor: '#d98a7a' }, { cor: '#e8b27c' }, { cor: '#b9788f', erro: true }, { cor: '#c9a08a' }],
  achado: 'Link que não abre',
};

// Destaque do Lumie. O laudo é fictício.
export const LUMIE = {
  frase: ['Exame de laboratório explicado', 'em linguagem simples.'],
  selo: ['18º COBRIC', 'artigo publicado', '2026'],
  laudo: [['Hemoglobina', '13,8 g/dL'], ['Glicose em jejum', '118 mg/dL'], ['Creatinina', '0,9 mg/dL']],
  destaque: 1,
  explicacao: ['Sua glicose ficou um pouco', 'acima da faixa esperada.', 'Converse com um médico.'],
};

export const PROJETOS = [
  { arquivo: 'navigg', nome: 'NAVIGG', texto: 'Robô que descobre por que a loja não vende', status: 'em construção', cor: '#ffb866' },
  { arquivo: 'lumie', nome: 'LUMIE', texto: 'Hub de saúde que explica exames em linguagem simples', status: 'publicado', cor: '#ff8a9a' },
];

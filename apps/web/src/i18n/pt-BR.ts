import type { WebMessages } from './en-US.ts'

export const ptBR: WebMessages = {
  meta: {
    title: 'Remote Harness: Claude Code e Codex pelo celular',
    description:
      'Claude Code, Codex, Gemini CLI, Kimi CLI e Qwen Code pelo celular: aprove permissões, mande prompts. Self-hosted, criptografia de ponta a ponta, código aberto.',
    imageAlt:
      'Remote Harness: acompanhe e comande seus agentes de código pelo celular. Claude Code, Codex, Gemini CLI, Kimi CLI e Qwen Code.',
  },
  nav: {
    skip: 'Ir para o conteúdo',
    how: 'Como funciona',
    features: 'Recursos',
    security: 'Segurança',
    install: 'Instalar',
    docs: 'Docs',
    github: 'GitHub',
    language: 'Idioma',
    menu: 'Menu',
  },
  hero: {
    eyebrow: 'Criptografado de ponta a ponta · tmux · código aberto',
    title: 'Acompanhe e comande seus agentes de código pelo celular.',
    lead: 'O Claude Code, o Codex, o Gemini CLI, o Kimi CLI ou o Qwen Code roda no tmux da sua própria máquina. O Remote Harness transmite a conversa para o seu celular de qualquer lugar, com criptografia de ponta a ponta: você lê o que o agente fez, responde aos pedidos de permissão, manda o próximo prompt e abre novas sessões.',
    install: 'Instalar na máquina',
    app: 'Baixar o app',
    platforms: 'macOS · Linux · Windows (WSL2)',
    phones: 'iOS · Android',
    terms: 'MIT, sem conta, sem VPN',
    carousel: { label: 'Telas do app', role: 'carrossel', previous: 'Tela anterior', next: 'Próxima tela' },
    slides: [
      { name: 'Sessões', label: 'A lista de sessões no app, com um pedido de permissão esperando' },
      {
        name: 'Conversa',
        label:
          'Uma sessão no app: o prompt, a resposta do agente, as chamadas de ferramenta e o campo de mensagem',
      },
      {
        name: 'Status ao vivo',
        label:
          'A tela bloqueada com duas atividades ao vivo: uma sessão trabalhando e outra esperando uma permissão',
      },
    ],
  },
  mock: {
    title: 'Sessões',
    host: 'MacBook Pro',
    count: '· 5 sessões',
    filters: ['todas', 'Pessoal', 'Trabalho'],
    waiting: 'Esperando você · 1',
    timer: '0:52',
    permission: {
      title: 'Adicionar rate limit no login',
      tool: 'Bash',
      command: 'gh pr create --fill --base main',
    },
    deny: 'Negar',
    always: 'Sempre',
    allow: 'Permitir',
    states: { running: 'rodando', waiting: 'esperando', idle: 'parada', ended: 'encerrada' },
    profiles: { personal: 'Pessoal', work: 'Trabalho' },
    sessions: [
      {
        title: 'Migrar a landing para Tailwind 4',
        folder: '~/projects/landing',
        branch: 'main',
        state: 'running',
        profile: 'personal',
        ago: '2 min',
      },
      {
        title: 'Adicionar rate limit no login',
        folder: '~/projects/acme-api',
        branch: 'feat/rate-limit',
        state: 'waiting',
        profile: 'work',
        ago: '4 min',
      },
      {
        title: 'Corrigir crash no onboarding',
        folder: '~/projects/acme-mobile',
        branch: 'fix/onboarding',
        state: 'idle',
        profile: 'work',
        ago: '12 min',
      },
      {
        title: 'Escrever post sobre tmux + agentes',
        folder: '~/projects/blog',
        branch: 'main',
        state: 'idle',
        profile: 'personal',
        ago: '40 min',
      },
      {
        title: 'Revisar pipeline de deploy',
        folder: '~/projects/acme-infra',
        branch: null,
        state: 'ended',
        profile: 'work',
        ago: '2 h',
      },
    ],
    conversation: {
      title: 'Corrigir crash no onboarding',
      folder: '~/projects/acme-mobile',
      branch: 'fix/onboarding',
      mode: 'aceitar edições',
      model: 'sonnet',
      context: '38% do contexto',
      prompt:
        'O app quebra no segundo passo do onboarding quando o usuário pula a foto. Descubra por quê e corrija',
      intro: 'Vou ver como os passos do onboarding leem a foto.',
      tools: [
        { name: 'Grep("photo" in src/onboarding)', result: 'src/onboarding/Profile.tsx:31: photo.uri' },
        { name: 'Edit(src/onboarding/Profile.tsx)', result: 'ok · +3 −1' },
        { name: 'Bash(pnpm test onboarding)', result: '✓ 12 testes · 1,4 s' },
      ],
      reply: 'Corrigido. O `Profile.tsx` lia `photo.uri` antes de conferir se uma foto foi escolhida:',
      points: ['o passo agora usa o avatar com as iniciais', 'um teste novo cobre pular a foto'],
      placeholder: 'Mensagem para Claude Code…',
    },
    live: {
      date: 'terça-feira, 21 de outubro',
      working: {
        who: 'Pessoal · MacBook Pro',
        title: 'Migrar a landing para Tailwind 4',
        folder: '~/projects/landing',
        timer: '4:36',
        sub: 'trabalhando',
        state: 'Trabalhando',
        step: 'Bash · pnpm',
        tools: '6 ferramentas',
      },
      waiting: {
        who: 'Trabalho · MacBook Pro',
        title: 'Adicionar rate limit no login',
        folder: '~/projects/acme-api',
        timer: '0:52',
        sub: 'esperando',
        state: 'Esperando você',
        step: 'permissão · Bash',
        tools: '9 ferramentas',
      },
    },
  },
  agents: {
    label: 'Funciona com',
    claude: 'Claude Code',
    openrouter: 'Modelos do OpenRouter',
    openrouterNote: 'via perfis',
    codex: 'Codex CLI',
    gemini: 'Gemini CLI',
    kimi: 'Kimi',
    qwen: 'Qwen Code',
    soon: 'em breve',
  },
  how: {
    eyebrow: 'Como funciona',
    title: 'Seu celular, sua máquina. Nada no meio consegue ler.',
    lead: 'As sessões rodam dentro do tmux. O agente conta o que acontece pelos seus hooks nativos, um daemon pequeno na máquina faz a ponte com o celular, e a criptografia de ponta a ponta mantém tudo privado.',
    phone: {
      title: 'Seu celular',
      body: 'App nativo para iOS e Android. Lê a conversa, responde permissões, manda prompts, teclas, fotos e voz. Push e status ao vivo, sem conteúdo dentro.',
    },
    link1: { top: 'WebSocket: direto ou relay', bottom: 'Noise, ponta a ponta · só aparelhos pareados' },
    machine: {
      title: 'Sua máquina',
      body: 'O daemon `remote-harness`: acompanha os transcripts, controla o tmux, recebe os hooks do agente em 127.0.0.1. Uma linha para instalar, um item de login ou unidade systemd para manter rodando.',
    },
    link2: { top: 'hooks + tmux', bottom: 'send-keys · capture-pane' },
    agents: {
      title: 'Seus agentes, no tmux',
      body: 'Uma janela por sessão, um alias por perfil, para Claude Code, Codex, Gemini CLI, Kimi CLI ou Qwen Code.',
      moreAliases: 'veja mais',
      aliases: [
        { mark: 'claude', text: 'pessoal → ~/.claude' },
        { mark: 'claude', text: 'trabalho → ~/.claude-work' },
        { mark: 'codex', text: 'codex → ~/.codex' },
        { mark: 'gemini', text: 'gem → ~/.gemini' },
        { mark: 'kimi', text: 'km → ~/.kimi' },
        { mark: 'qwen', text: 'qw → ~/.qwen' },
        { mark: 'claude', text: 'openrouter → ~/.claude-openrouter' },
      ],
    },
    steps: [
      {
        title: 'Instale na máquina',
        body: 'Um comando. Ele confere tmux, git, ripgrep e Node, encontra seus perfis e instala os atalhos.',
      },
      {
        title: 'Escaneie o QR code',
        body: 'A instalação mostra no fim (ou `remote-harness pair`). Em casa ou fora, o celular acha a máquina, pronto.',
      },
      {
        title: 'Rode o seu alias',
        body: '`trabalho` abre o Claude Code no tmux com aquele perfil. A sessão aparece no celular, totalmente controlável.',
      },
    ],
  },
  features: {
    eyebrow: 'Recursos',
    title: 'Tudo o que o terminal mostra, e as partes que o terminal não consegue.',
    items: [
      {
        glyph: '≡',
        title: 'Uma lista, todos os perfis',
        body: 'Sessões de todos os seus perfis, ordenadas pelo que se mexeu por último, com uma faixa “esperando você” no topo.',
      },
      {
        glyph: '●',
        title: 'Conversa ao vivo',
        body: 'Markdown, raciocínio, chamadas de ferramenta, diffs e resultados, transmitidos na hora e paginados até o começo.',
      },
      {
        glyph: '⛨',
        title: 'Permissões no bolso',
        body: 'Permitir, negar ou permitir sempre. O “sempre” vira uma regra escrita pelo próprio agente, desfazível pela CLI.',
      },
      {
        glyph: '⏎',
        title: 'Fila ou enviar agora',
        body: 'Enfileire os próximos pedidos enquanto o agente trabalha; eles entram em ordem quando o turno termina. Segure para enviar na hora.',
      },
      {
        glyph: '▣',
        title: 'Terminal bruto',
        body: 'O próprio painel do tmux, para menus e tudo o que a visão estruturada não cobre, com uma barra de teclas para Esc, Ctrl+C, setas e Tab.',
      },
      {
        glyph: '⎇',
        title: 'Abrir, retomar, encerrar',
        body: 'Novas sessões em qualquer pasta, opcionalmente num worktree git próprio. Retome as somente leitura. Encerre com limpeza do worktree que nunca descarta trabalho em silêncio.',
      },
      {
        glyph: '◔',
        title: 'Status ao vivo',
        body: 'Tela de bloqueio e Dynamic Island no iOS, uma notificação silenciosa no Android: estado, tipo de passo e tempo decorrido, nunca o texto.',
      },
      {
        glyph: '⌥',
        title: 'Subagentes, voz, fotos',
        body: 'Acompanhe subagentes e tarefas em segundo plano, dite prompts no aparelho, anexe fotos. Autocompletar para @arquivos e /comandos.',
      },
    ],
  },
  security: {
    eyebrow: 'Privacidade e segurança',
    title: 'O daemon é um shell remoto, então vem trancado por padrão.',
    items: [
      {
        title: 'O relay não consegue ler',
        body: 'Em casa o app fala direto com o daemon; fora, por um relay de conexão. Os dois caminhos têm criptografia de ponta a ponta com Noise e chaves por aparelho, então o relay só repassa bytes que não consegue ler, e não guarda registros.',
      },
      {
        title: 'Chaves por aparelho',
        body: 'Cada celular pareia com um código de uso único que expira em 5 minutos e ganha chaves próprias, guardadas no Keychain (macOS), no Secret Service (Linux) ou no armazenamento seguro do celular. Revogue qualquer um quando quiser.',
      },
      {
        title: 'Push sem conteúdo',
        body: 'As notificações levam um título, um perfil e um id de sessão. O status ao vivo acrescenta o nome e a pasta da sessão, nada da conversa.',
      },
      {
        title: 'Sem bypass',
        body: 'O app nunca oferece o modo “bypass permissions” do agente. Edições nos seus dotfiles são mescladas, com backup e totalmente reversíveis.',
      },
      {
        title: 'Só se você quiser',
        body: 'Nada é enviado a lugar nenhum sem a sua escolha: push pelo seu próprio projeto Firebase ou pelo relay sem conteúdo, relatórios de erro e dados de desempenho, sempre sem conteúdo das sessões.',
      },
      {
        title: 'Código aberto',
        body: 'Licença MIT, construído às claras com OpenSpec. Leia o [SECURITY.md](https://github.com/maarkN/remote-harness/blob/main/SECURITY.md) para relatar um problema.',
      },
    ],
  },
  install: {
    eyebrow: 'Instalar',
    title: 'Uma linha na máquina, um escaneio no celular.',
    tabUnix: 'macOS · Linux',
    tabWindows: 'Windows (WSL2)',
    copy: 'Copiar',
    copied: 'Copiado',
    copyLabel: 'Copiar o comando de instalação',
    unixNote:
      'Confere o sistema, instala o que falta (Homebrew, apt, dnf, pacman ou zypper), compila o daemon e abre a instalação guiada.',
    windowsNote:
      'No PowerShell. Configura o WSL2 com Ubuntu quando falta (reinicie se pedir e rode de novo) e então executa o instalador Linux dentro dele.',
    requirements: [
      'Node 24+ (incluído se faltar)',
      'tmux',
      'git',
      'ripgrep',
      'claude, codex, gemini, kimi ou qwen no PATH',
    ],
    appTitle: 'Baixar o app',
    ios: { title: 'iPhone e iPad', detail: 'TestFlight (beta) · iOS 17+' },
    android: { title: 'Android', detail: 'Google Play (teste) · Android 10+' },
    appNote:
      'Nada mais para instalar no celular. Instalou o app primeiro? A tela de pareamento guia a instalação na máquina.',
  },
  faq: {
    eyebrow: 'Docs e FAQ',
    title: 'As primeiras perguntas',
    lead: 'O guia completo está na [documentação](/pt-br/docs/): primeiros passos, uso do app, a CLI do daemon, segurança, solução de problemas. Dois guias para começar: [usar o Claude Code pelo celular](/pt-br/docs/claude-code-on-your-phone/) e [aprovar os pedidos de permissão dele](/pt-br/docs/claude-code-permissions-on-your-phone/).',
    items: [
      {
        q: 'Funciona fora de casa?',
        a: 'Sim: direto em casa e, fora, pelo relay de conexão com criptografia de ponta a ponta, sem abrir portas nem VPN. A máquina precisa estar acordada; a página Solução de problemas das docs cobre as opções de suspensão e bloqueio.',
      },
      {
        q: 'Quais agentes são suportados?',
        a: 'Claude Code, Codex CLI, Gemini CLI, Kimi CLI e Qwen Code, com todos os perfis (`CLAUDE_CONFIG_DIR`, `CODEX_HOME`, `~/.gemini`, `KIMI_SHARE_DIR`, `QWEN_HOME`) numa lista só, inclusive perfis do Claude Code roteados pelo OpenRouter.',
      },
      {
        q: 'Qual é a diferença para o Remote Control do Claude Code?',
        a: 'O Remote Control faz parte do Claude Code: precisa de um plano do claude.ai e leva a sessão pela API da Anthropic. O Remote Harness também comanda o Codex CLI, o Gemini CLI, o Kimi CLI e o Qwen Code, não precisa de conta própria e criptografa a sessão de ponta a ponta entre o seu celular e o seu computador: veja [como ele se compara](/pt-br/docs/compare/).',
      },
      {
        q: 'Ele roda meu agente sem supervisão?',
        a: 'Só até onde os modos de permissão do próprio agente permitem. O app oferece padrão, aceitar edições, plano e auto; nunca oferece bypass. Toda permissão continua passando por você, no celular ou na máquina.',
      },
      {
        q: 'E as sessões abertas fora do tmux?',
        a: 'Continuam aparecendo, somente leitura. Retome uma pelo celular e ela reabre dentro do tmux, totalmente controlável.',
      },
      {
        q: 'Existe algum componente na nuvem?',
        a: 'Só relays que não conseguem ler nada. Fora de casa o relay de conexão repassa o tráfego criptografado de ponta a ponta (ou rode o seu), e o push opcional passa pelo FCM (seu projeto Firebase ou o relay de push sem conteúdo). Nada guarda as suas sessões.',
      },
      {
        q: 'O daemon precisa de um Mac?',
        a: 'Não: macOS, Linux (systemd) e Windows via WSL2 são suportados. O app roda em iOS e Android.',
      },
    ],
  },
  footer: {
    docs: 'Docs',
    github: 'GitHub',
    releases: 'Releases',
    security: 'Segurança',
    privacy: 'Privacidade',
    license: 'MIT',
    legal:
      'Remote Harness é um projeto independente, sem afiliação, endosso ou patrocínio da Anthropic, OpenAI, Google, Moonshot AI, Alibaba Cloud ou OpenRouter. “Claude” e “Claude Code” são marcas da Anthropic, PBC; “Codex” é marca da OpenAI; “Gemini” é marca da Google LLC; Kimi, Qwen e OpenRouter e seus logos pertencem aos respectivos donos. As capturas mostram sessões de demonstração.',
    contributors: 'Contribuidores',
    madeBy: 'Feito por',
  },
  docs: {
    title: 'Documentação',
    home: 'Início',
    pages: 'Páginas',
    search: 'Buscar na documentação',
    noResults: 'Nenhum resultado',
    onThisPage: 'Nesta página',
    previous: 'Anterior',
    next: 'Próxima',
    applies: 'Vale para {{version}}',
    fallback: 'Esta página ainda não foi traduzida; aqui está a versão em inglês.',
    groups: { start: 'Começo', guides: 'Guias', reference: 'Referência' },
  },
  installPage: {
    title: 'Instalar o Remote Harness',
    description:
      'Um comando instala o Remote Harness no macOS, Linux ou Windows (WSL2): confere o sistema, compila o daemon e abre o setup guiado.',
    eyebrow: 'Instalar',
    heading: 'Uma linha no terminal do seu computador.',
    lead: 'O mesmo endereço serve para todos: curl e wget recebem o script de macOS · Linux, o PowerShell recebe o do Windows e o navegador recebe esta página.',
    unix: 'macOS · Linux · WSL',
    windows: 'Windows (PowerShell)',
    detected: 'Para o seu sistema',
    others: 'Outros sistemas',
    phone: 'Rode no terminal do computador em que o seu agente de código roda, não no celular.',
    version: 'Instalando `{{ref}}` em vez da última versão.',
    next: 'Passo a passo, com o que fazer depois do setup: [primeiros passos]({{docs}}).',
  },
  appLink: {
    title: 'Instalar o app',
    lead: 'O Remote Harness para o seu celular, compilado e publicado do seu computador.',
    version: 'Versão {{version}} ({{build}}) · {{date}}',
    notPublished: 'Ainda não publicado.',
    size: '{{size}} MB',
    ios: {
      title: 'iPhone e iPad',
      install: 'Instalar',
      registered:
        'Só iPhones e iPads cadastrados no time de desenvolvedor instalam este build ([como incluir o seu](/pt-br/docs/getting-started/#cadastrar-um-iphone-ou-ipad)). Abra esta página no Safari.',
      developerMode:
        'Na primeira vez, o iOS pede para ligar o Modo de Desenvolvedor: Ajustes → Privacidade e Segurança → Modo de Desenvolvedor, e reiniciar.',
    },
    android: {
      title: 'Android',
      download: 'Baixar o APK',
      unknownApps:
        'O navegador pede para permitir a instalação de apps desconhecidos (Configurações → Apps → Acesso especial → Instalar apps desconhecidos). Depois abra o arquivo baixado.',
      updates: 'Um APK mais novo instala por cima do anterior e mantém o pareamento.',
    },
    qr: 'Aponte a câmera do celular para abrir esta página nele.',
    qrLabel: 'QR code desta página',
    showAll: 'Não é o seu aparelho? Mostrar todas as opções',
    private: 'Link privado: quem tiver o link baixa estes builds. Não publique em lugar aberto.',
  },
  notFound: {
    title: 'Página não encontrada',
    body: 'Não há nada neste endereço. A página inicial explica o app; o repositório tem o código e a documentação.',
    home: 'Voltar à página inicial',
    github: 'Abrir o repositório',
  },
}

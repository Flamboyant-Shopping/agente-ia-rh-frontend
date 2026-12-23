# Agente de IA de Pessoas · Grupo Flamboyant (front-end)

## Regras de trabalho (obrigatórias)
- Nunca faça commit, push, deploy (Vercel ou outro) nem publique pacotes. O desenvolvedor faz isso manualmente.
- Antes de qualquer alteração em arquivos, explique o que pretende mudar e em quais arquivos, e espere a aprovação. Não crie, edite nem apague arquivos sem aprovação.
- Não rode comandos que alterem o projeto (instalar ou remover pacotes, apagar arquivos, git checkout, git reset, git restore) sem aprovação.
- Pode ler arquivos e rodar comandos só de leitura e verificação (typecheck, lint, test) sem pedir.
- Não suba servidor na porta 3333; o desenvolvedor mantém o npm run dev rodando.
- Ao terminar, liste os arquivos alterados e não faça commit.

## O projeto

Demonstração local de um chatbot de RH para WhatsApp, para os colaboradores internos do Grupo Flamboyant (cerca de 510). Todos os dados são fictícios.

Este repositório é o **front-end React** (Vite + TypeScript + React Router). Ele apresenta o projeto em páginas e traz um simulador de celular que conversa com o **back-end Fastify** (repositório irmão `../agente-ia-rh-backend`) por HTTP em `/api`, porta 3333. O Vite encaminha `/api` para `http://127.0.0.1:3333` (ou para `VITE_API_PROXY`).

## Mapa do código

- `src/routes.ts`: lista das páginas (caminho, título, componente) usada pelo menu e pela paginação; `adminScreens` guarda as telas do RH, que entram no menu mas ficam fora da paginação.
- `src/features/monitoring/`: painel de acompanhamento do RH em `/monitoring` (indicadores de `/api/health`, lacunas e alertas, atualizados a cada 15 s). `api.ts` é o único ponto que conhece as rotas e os campos em português da API e converte para os tipos em inglês (`types.ts`); textos em `src/content/monitoring.ts`.
- `src/pages/`: uma tela por arquivo (Visão geral, Produto, Fases, Jornada, Arquitetura, Segurança, Atendente, Base, Governança, Custos, Próximos passos). Só montam o visual.
- `src/content/`: todo o texto das telas, um `.ts` tipado por tela; `interface.ts` guarda textos comuns (topo, rodapé, celular).
- `src/components/`: peças visuais reutilizáveis, cada uma com seu `.module.css`. Destaques:
  - `PhoneMock`: celular com visual de conversa no iPhone, ligado ao `/api/chat`;
  - `AtendenteDP`: caixa para simular o atendente humano;
  - `SimulacaoPainel`: painel "O que aconteceu" ao lado do celular;
  - `LayerPipeline`, `JourneyFlow`, `MiniSimulador`: esteira e jornada interativas;
  - `CalculadoraCustos`, `BarChart`: custos e gráficos.
- `src/simulador/`: estado do simulador (`SimuladorContext`, `contexto.ts`), trilha da esteira e confirmações de demonstração.
- `src/api/`: cliente HTTP do back-end (`client.ts`) e verificação de saúde da API.
- `src/hooks/`: `useApiHealth`, `useBase` (base de conhecimento real vinda da API).
- `src/lib/custos.ts`: cálculo de custos (com teste em `custos.test.ts`).
- `src/layout/`: topo, rodapé, paginação e moldura das páginas.
- `src/styles/`: `tokens.css` (cores, fonte Poppins, espaçamentos) e `global.css`.
- `Dockerfile` e `nginx/default.conf`: imagem de produção (build com Node 24, nginx na porta 8080), com `/api` encaminhado para `http://agente-rh-api:3333`. A CSP só aceita recursos do próprio front; a Poppins vem do pacote `@fontsource/poppins`.
- `docs/roteiro-demonstracao.md`: roteiro para apresentar a demonstração.
- `referencia/`: imagens de inspiração visual; não entram no código nem no commit.

## Decisões já tomadas (não mudar sem pedir)

- Esteira de 8 camadas para cada mensagem.
- IA só na camada 7 (Claude Haiku 5.5); as outras camadas são regras e respostas aprovadas.
- Personalização por filtro de perfil antes da IA: a IA só vê o que vale para aquele colaborador.
- Banco de dados só no back-end, no mesmo Docker Compose da API; o front nunca acessa o banco direto.
- Identificação por telefone + data de nascimento + 3 primeiros dígitos do CPF. Depois de 3 confirmações erradas, o back-end bloqueia o perfil (no produto, o telefone) por 30 minutos em todas as sessões; reiniciar a conversa no simulador não libera. Na demonstração, `POST /api/chat/desbloquear { perfilId }` libera; no produto, quem libera é o RH.
- Atendente humano atende pelo próprio WhatsApp.
- Uma única mensagem por resposta (cada balão custa no WhatsApp).
- Custos em reais: R$ 0,035 por mensagem acima das 1.000 grátis.
- Visual: fonte Poppins em tudo, sem espaçamento positivo entre letras; o simulador lembra um mensageiro no iPhone, sem logo, nome ou ícones oficiais do WhatsApp (ícones do lucide-react).

**Mudanças de decisão:** se uma tarefa pedir ou levar a uma decisão diferente das listadas aqui, pergunte ao usuário antes de seguir. Com a aprovação, registre a nova decisão neste arquivo.

## Regras de escrita (interface e bot)

- Português do Brasil.
- Sem travessões (—).
- Sem vírgula antes de "e".
- Frase que começa com expressão de tempo leva vírgula depois (ex.: "Hoje, ...").
- Sem letras espaçadas (nada de `letter-spacing` positivo).

## Regras de código

- TypeScript strict.
- Código novo (pastas, arquivos, componentes, funções, tipos, classes CSS e URLs) em inglês; textos da tela e comentários em português. O código antigo segue em português até ser migrado.
- O menu do topo vira botão "Menu" abaixo de 1440px (com o item Acompanhamento, a linha não cabe em 1280px).
- Textos fora do JSX: no front, em `src/content/`; no back, em `mensagens.ts`.
- Nunca expor CPF, data de nascimento ou a chave da API (nem em logs, telas ou testes).
- Testes sem rede.
- CSS Modules por componente; cores e medidas vêm de `tokens.css`.
- Respeitar `prefers-reduced-motion`, contraste mínimo 4,5:1, foco visível e labels nos campos.

## Como rodar

```sh
npm install
npm run dev          # Vite em http://localhost:5173
# em outro terminal, no back-end:
cd ../agente-ia-rh-backend && npm run dev   # API em http://localhost:3333
```

Sem o back-end, o site abre e o simulador mostra o aviso de API fora do ar.

## Docker

- O `docker-compose.yml` fica no repositório `agente-ia-rh-backend` e sobe o front, a API e o banco juntos.
- Nunca usar, sugerir nem documentar `docker compose down -v` ou `docker volume rm`: esses comandos apagam o banco de dados. Para parar o sistema, usar só `docker compose down`.
- As pendências do banco (reconexão da API e usuário com menos permissões) são tratadas no back e estão no CLAUDE.md dele.

## Testar e verificar

```sh
npm test             # vitest
```

Antes de cada commit:

```sh
npx tsc -b && npm run lint && npm test && npm run build
```

Para mudanças visuais, conferir em 375px, 1280px e 1920px (sem rolagem horizontal).

Sempre que uma mudança alterar algo descrito aqui, atualize este arquivo no mesmo commit.

## Decisões pendentes com o RH

- Proporcional do VA: dias úteis ou dias corridos?
- Plano de saúde: o que significam os 8% a 25% (coparticipação, faixa de desconto em folha)?
- Canal para dados pessoais: por onde o colaborador trata dados sensíveis?
- Tom de voz do bot.
- Contatos de cada área (DP, benefícios, saúde etc.).

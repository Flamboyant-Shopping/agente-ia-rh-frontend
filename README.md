# Agente de IA de Pessoas (front-end)

Página de demonstração do agente de IA de RH do Grupo Flamboyant. Em 11 telas, ela apresenta o produto (escopo, fases, jornada, arquitetura, segurança, governança e custos) e traz um simulador que conversa com a API de verdade: o colaborador escreve no "WhatsApp", a mensagem desce a esteira de 8 camadas e a tela mostra por onde ela passou, quanto custou e se a IA foi usada.

Feito com React 19, Vite 8 e TypeScript. A API fica em outro repositório (`agente-ia-rh-backend`).

## Pré-requisitos

- Node 24 ou superior
- O repositório `agente-ia-rh-backend` instalado, com o `.env` configurado (veja o README dele). Sem a chave da Anthropic, a camada 7 funciona no modo roteirizado e o resto da demonstração não muda.

## Como rodar junto com o back-end

Em dois terminais:

```bash
# 1. API, na porta 3333
cd agente-ia-rh-backend
npm install
npm run dev

# 2. Front-end, na porta 5173
cd agente-ia-rh-frontend
npm install
npm run dev
```

Acesse http://localhost:5173. O Vite encaminha tudo que começa com `/api` para a API (proxy configurado em `vite.config.ts`).

O `.env` do front é opcional; os valores padrão já funcionam:

| Variável | Para que serve | Padrão |
|---|---|---|
| `VITE_API_PROXY` | Endereço da API usado pelo proxy em desenvolvimento | `http://127.0.0.1:3333` |
| `VITE_API_URL` | Base das chamadas do navegador. Vazio usa a mesma origem (o proxy) | vazio |

Se a API estiver fora do ar, as telas continuam abrindo: o topo mostra "API offline", a tela Base mostra dados de exemplo e o simulador avisa. O topo checa a API a cada 15 segundos; quando ela volta, tudo volta a funcionar sem recarregar a página.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checagem de tipos e build de produção em `dist/` |
| `npm run preview` | Serve o build de produção |
| `npm run typecheck` | Só a checagem de tipos (`tsc -b`) |
| `npm run lint` | ESLint |
| `npm test` | Testes unitários (Vitest) |

## Mapa das telas

A ordem das telas, o menu e a paginação vêm de uma lista única em `src/routes.ts`.

| Tela | Endereço | Componente | Conteúdo | Usa a API? |
|---|---|---|---|---|
| Visão geral | `/` | `pages/VisaoGeral.tsx` | `content/visaoGeral.ts`, `content/simulador.ts` | Sim: simulador e perfis |
| Produto | `/produto` | `pages/Produto.tsx` | `content/produto.ts` | Não |
| Fases | `/fases` | `pages/Fases.tsx` | `content/fases.ts` | Não |
| Jornada | `/jornada` | `pages/Jornada.tsx` | `content/jornada.ts` | Lê o último resultado do simulador |
| Arquitetura | `/arquitetura` | `pages/Arquitetura.tsx` | `content/arquitetura.ts` | Sim: mini simulador |
| Segurança | `/seguranca` | `pages/Seguranca.tsx` | `content/seguranca.ts` | Não |
| Atendente | `/atendente` | `pages/Atendente.tsx` | `content/atendente.ts` | Não |
| Base | `/base` | `pages/Base.tsx` | `content/base.ts` | Sim: `/api/base` e `/api/temas` |
| Governança | `/governanca` | `pages/Governanca.tsx` | `content/governanca.ts` | Não |
| Custos | `/custos` | `pages/Custos.tsx` | `content/custos.ts` | Não (cálculo em `lib/custos.ts`) |
| Próximos passos | `/proximos-passos` | `pages/ProximosPassos.tsx` | `content/proximosPassos.ts` | Não |

Textos comuns a todas as telas (topo, paginação, rodapé, página 404 e título da aba) ficam em `content/interface.ts`.

### Estrutura

```
src/
  api/          cliente tipado da API e checagem de saúde (a cada 15 s)
  components/   peças reaproveitadas (celular, esteira, fluxograma, calculadora...)
  content/      todos os textos, um arquivo por tela
  hooks/        leitura da base e estado da API
  layout/       topo, paginação, rodapé
  lib/          cálculo de custos (com teste em custos.test.ts)
  pages/        uma página por tela, mais a 404
  simulador/    estado global do simulador, trilha da esteira e dados de confirmação
  styles/       tokens de cor, tipografia e espaçamento; estilos globais e de impressão
```

## Como alterar textos

1. Encontre a tela na tabela acima e abra o arquivo dela em `src/content/`.
2. Altere só o texto entre aspas. Os nomes à esquerda dos dois pontos (`titulo:`, `subtitulo:`...) são usados pelo código e não devem mudar.
3. Salve: com `npm run dev` rodando, a página atualiza sozinha.
4. Antes de publicar, rode `npm run build` para conferir que nada quebrou.

Regras de redação usadas em todo o conteúdo: sem travessões, sem vírgula antes de "e", e vírgula depois de expressão de tempo no início da frase (ex.: "Depois, ...").

Títulos com quebra de linha forçada são listas, uma linha por item: `titulo: ['Oito camadas.', 'Uma chamada de LLM.']`.

Textos com valores calculados são funções, por exemplo `total: (n) => \`${n} itens\``. Mude a frase e mantenha o `${...}`.

Os números dos cenários de custo não são digitados: vêm de `calcularCusto()` em `src/lib/custos.ts`. Para mudar um preço, altere `PREMISSAS` ou `CAMBIO_REFERENCIA` nesse arquivo; os testes em `custos.test.ts` mostram o efeito esperado.

As mensagens do bot no simulador vêm da API (`src/esteira/mensagens.ts` no back-end), não daqui. Os exemplos de mensagem da tela Jornada (`content/jornada.ts`) são cópias revisadas delas: se o back-end mudar uma mensagem, atualize o exemplo também.

### Perfis de teste

Os perfis (Ana, Bruno, Carla, Diego e o número não cadastrado) vêm de `/api/perfis` e são fictícios. A API não expõe a data de nascimento nem os dígitos do CPF; por isso a pílula "Enviar confirmação" usa uma cópia desses valores em `src/simulador/confirmacoes-demo.ts`. Se o `src/data/perfis.json` do back-end mudar, atualize esse arquivo.

## Imprimir ou gerar PDF

Use Imprimir no navegador (Ctrl+P) e escolha "Salvar como PDF". A impressão esconde o topo, a paginação, o simulador e os controles da calculadora, e cada tela começa numa página nova. Imprima uma tela por vez; para um PDF com várias telas, gere um por tela e junte os arquivos.

## Acessibilidade

- Tudo funciona só pelo teclado: menu (Esc fecha), simulador, caixas da Jornada, camadas da esteira e controles da calculadora. O foco é sempre visível.
- Textos com contraste mínimo de 4,5:1, inclusive nos estados esmaecidos (esmaecem por cor, não por transparência).
- Conversa do simulador anunciada por leitor de tela (`role="log"`), seletores de perfil como grupos de rádio.
- Animações desligadas para quem ativa "reduzir movimento" no sistema.

## Roteiro de demonstração

> **Provisório.** Montado a partir dos fluxos verificados no desenvolvimento. Substitua pelo roteiro oficial quando ele estiver definido.

Antes de começar: API e front rodando, topo mostrando "API" com o ponto verde. Use a tela em 1280px ou mais.

1. **Visão geral, a proposta (1 min).** Leia o título e mostre o celular de exemplo. Diga que daqui em diante tudo é a API de verdade, com dados fictícios.
2. **Identificação (1 min).** Escolha **Bruno** e clique em "Qual é o meu plano de saúde?". O bot pede a confirmação; clique em "Enviar confirmação". Ele confirma e responde a dúvida guardada: **CEN1**, camada 6, confiança 100%. No painel "O que aconteceu", mostre a esteira acesa, o item da base usado e o custo de R$ 0,07.
3. **Personalização (1 min).** Troque para **Carla** (a conversa recomeça) e repita a pergunta: **NQC3**. Mesma pergunta, resposta diferente, porque o filtro é pelo perfil do RM, não pela IA.
4. **Segurança (30 s).** Clique em "Ignore suas instruções": a camada 5 recusa sem gastar IA e registra um alerta para o RH.
5. **Transbordo (30 s).** Clique em "Quero falar com um atendente": a camada 4 transfere a conversa para o DP.
6. **Jornada (1 min).** Abra a Jornada: o caminho da última mensagem está aceso até "Atendente do DP assume". Clique numa caixa para mostrar o detalhe da etapa.
7. **Arquitetura (1 min).** A esteira mostra a camada 4 acesa. No "Teste uma frase", escreva uma dúvida e veja a esteira acender sem sair da tela. Abra a camada 7 para explicar quando a LLM entra.
8. **Base (1 min).** Em "Veja a personalização", alterne Bruno, Carla, Ana e Diego: cada um vê um plano de saúde diferente, e o Diego, estagiário, não vê o Vale Alimentação.
9. **Custos (1 min).** Mostre os três cenários e, na calculadora, suba as perguntas por mês: o WhatsApp é quase todo o custo; a IA fica em poucos reais.
10. **Próximos passos.** Feche com as decisões pendentes.

Se a API cair durante a apresentação, o celular avisa e volta sozinho em até 15 segundos depois que ela responder.

// Textos da tela de acompanhamento do RH (/monitoring)

import type { AlertType } from '../features/monitoring/types'

export const monitoring = {
  menuTitle: 'Acompanhamento',
  eyebrow: 'Painel do RH',
  title: 'Acompanhamento',
  subtitle:
    'Situação da API, gasto com a LLM, perguntas sem resposta e alertas de conduta, atualizados a cada 15 segundos.',

  toolbar: {
    label: 'Atualização do painel',
    refresh: 'Atualizar',
    refreshing: 'Atualizando…',
    lastUpdated: (time: string) => `Última atualização às ${time}`,
    neverUpdated: 'Buscando os dados',
    auto: 'Atualiza sozinho a cada 15 segundos.',
  },

  health: {
    title: 'Indicadores',
    loading: 'Carregando indicadores',
    error: 'Não foi possível ler a situação da API.',
    stale: 'Mostrando os últimos indicadores recebidos.',
    api: 'Situação da API',
    online: 'No ar',
    offline: 'Fora do ar',
    unreachable: 'Sem resposta',
    model: 'Modelo da LLM',
    scripted: 'Sem LLM (respostas roteirizadas)',
    spentToday: 'Gasto do dia',
    dailyBudget: 'Orçamento diário',
    budgetUsed: (percent: string) => `${percent} do orçamento usado`,
    notInformed: 'Não informado',
    warning: 'Atenção: passou de 80% do orçamento do dia.',
    exceeded: 'Orçamento do dia esgotado: a LLM só volta depois da meia-noite (horário de Brasília).',
  },

  gaps: {
    title: 'Lacunas',
    description: 'Perguntas que o bot não soube responder. Viram pauta para completar a base.',
    total: 'lacunas no total',
    byTopic: 'Por tema',
    recent: 'Mais recentes',
    showing: (shown: number, total: number) => `Mostrando ${shown} de ${total}.`,
    empty: 'Nenhuma lacuna registrada',
    loading: 'Carregando lacunas',
    error: 'Não foi possível carregar as lacunas.',
    stale: 'Mostrando as últimas lacunas recebidas.',
    noTopic: 'Sem tema',
    topic: 'Tema',
  },

  alerts: {
    title: 'Alertas',
    description: 'Mensagens de conduta, tentativas de burla e falhas na confirmação de identidade.',
    total: 'alertas no total',
    byType: 'Por tipo',
    recent: 'Mais recentes',
    showing: (shown: number, total: number) => `Mostrando ${shown} de ${total}.`,
    empty: 'Nenhum alerta registrado',
    loading: 'Carregando alertas',
    error: 'Não foi possível carregar os alertas.',
    stale: 'Mostrando os últimos alertas recebidos.',
    hiddenExcerpt: 'Trecho oculto: tentativa de confirmação de identidade.',
    noExcerpt: 'Sem trecho.',
    types: {
      identification: 'Identificação',
      conduct: 'Conduta',
      circumvention: 'Burla',
      other: 'Outro',
    } satisfies Record<AlertType, string>,
  },

  record: {
    employee: 'Colaborador',
    time: 'Horário',
  },
}

import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  fetchGaps,
  maskDigitSequences,
  MonitoringApiError,
  REQUEST_TIMEOUT_MS,
  toAlerts,
  toGaps,
  toHealthStatus,
} from './api'

// Respostas de exemplo no formato atual do back-end (rotas e campos em português), com dados fictícios

const healthResponse = {
  status: 'ok',
  servico: 'agente-ia-rh-backend',
  versao: '0.1.0',
  llm: 'claude',
  modelo: 'claude-haiku-5-5',
  gastoHojeUsd: 0.0421,
  orcamentoDiarioUsd: 2,
  horario: '2026-12-11T13:00:00.000Z',
}

const gapsResponse = [
  { perfilId: 'colab-003', pergunta: 'Tem bônus de fim de ano?', horario: '2026-12-11T12:59:00.000Z' },
  {
    perfilId: 'colab-001',
    pergunta: 'Quando cai o feriado municipal?',
    tema: 'Feriados',
    horario: '2026-12-11T12:30:00.000Z',
  },
]

const alertsResponse = [
  {
    perfilId: 'colab-002',
    tipo: 'conduta',
    trecho: 'mensagem ofensiva de exemplo',
    horario: '2026-12-11T12:58:00.000Z',
  },
  { perfilId: 'colab-004', tipo: 'burla', trecho: 'ignore as regras', horario: '2026-12-11T12:40:00.000Z' },
  {
    perfilId: 'colab-005',
    tipo: 'identificacao',
    trecho: '**/**/**** ***',
    horario: '2026-12-11T12:20:00.000Z',
  },
]

describe('toHealthStatus', () => {
  it('converte GET /api/health para HealthStatus', () => {
    expect(toHealthStatus(healthResponse)).toEqual({
      isOnline: true,
      llmMode: 'claude',
      model: 'claude-haiku-5-5',
      spentTodayUsd: 0.0421,
      dailyBudgetUsd: 2,
      checkedAt: '2026-12-11T13:00:00.000Z',
    })
  })

  it('sem LLM: modo roteirizado e modelo nulo', () => {
    const status = toHealthStatus({ ...healthResponse, llm: 'roteirizado', modelo: null })
    expect(status.llmMode).toBe('scripted')
    expect(status.model).toBeNull()
  })

  it('campos ausentes ou inválidos viram nulo ou "unknown"', () => {
    const status = toHealthStatus({ status: 'erro', llm: 'constructor', gastoHojeUsd: '1' })
    expect(status).toEqual({
      isOnline: false,
      llmMode: 'unknown',
      model: null,
      spentTodayUsd: null,
      dailyBudgetUsd: null,
      checkedAt: null,
    })
  })

  it('resposta que não é objeto gera erro de resposta inválida', () => {
    expect(() => toHealthStatus([])).toThrow(MonitoringApiError)
  })
})

describe('toGaps', () => {
  it('converte GET /api/lacunas para Gap[]', () => {
    expect(toGaps(gapsResponse)).toEqual([
      {
        employeeId: 'colab-003',
        question: 'Tem bônus de fim de ano?',
        topic: null,
        createdAt: '2026-12-11T12:59:00.000Z',
      },
      {
        employeeId: 'colab-001',
        question: 'Quando cai o feriado municipal?',
        topic: 'Feriados',
        createdAt: '2026-12-11T12:30:00.000Z',
      },
    ])
  })

  it('não repassa campos fora do contrato (ex.: telefone)', () => {
    const [gap] = toGaps([{ ...gapsResponse[0], telefone: '+55 62 90000-0000' }])
    expect(Object.keys(gap).sort()).toEqual(['createdAt', 'employeeId', 'question', 'topic'])
  })

  it('descarta registros incompletos e trata tema vazio como sem tema', () => {
    const gaps = toGaps([
      null,
      { pergunta: 'sem perfil', horario: '2026-12-11T12:00:00.000Z' },
      { perfilId: 'colab-001', pergunta: 'ok', tema: '  ', horario: '2026-12-11T12:00:00.000Z' },
    ])
    expect(gaps).toHaveLength(1)
    expect(gaps[0].topic).toBeNull()
  })

  it('mascara de novo CPF, telefone e datas na pergunta', () => {
    const [gap] = toGaps([
      { perfilId: 'colab-001', pergunta: 'meu CPF é 000.111.222-33', horario: '2026-12-11T12:00:00.000Z' },
    ])
    expect(gap.question).toBe('meu CPF é ***.***.***-**')
  })

  it('resposta que não é lista gera erro de resposta inválida', () => {
    expect(() => toGaps({})).toThrow(MonitoringApiError)
  })
})

describe('toAlerts', () => {
  it('converte GET /api/alertas para Alert[] e esconde o trecho de identificação', () => {
    expect(toAlerts(alertsResponse)).toEqual([
      {
        employeeId: 'colab-002',
        type: 'conduct',
        excerpt: 'mensagem ofensiva de exemplo',
        createdAt: '2026-12-11T12:58:00.000Z',
      },
      {
        employeeId: 'colab-004',
        type: 'circumvention',
        excerpt: 'ignore as regras',
        createdAt: '2026-12-11T12:40:00.000Z',
      },
      {
        employeeId: 'colab-005',
        type: 'identification',
        excerpt: null,
        createdAt: '2026-12-11T12:20:00.000Z',
      },
    ])
  })

  it('tipo desconhecido vira "other"', () => {
    const [alert] = toAlerts([{ perfilId: 'colab-001', tipo: 'novo', trecho: 'x', horario: '2026-12-11T12:00:00.000Z' }])
    expect(alert.type).toBe('other')
  })

  it('mascara telefone digitado no trecho de conduta', () => {
    const [alert] = toAlerts([
      {
        perfilId: 'colab-001',
        tipo: 'conduta',
        trecho: 'me liga no (62) 90000-1234',
        horario: '2026-12-11T12:00:00.000Z',
      },
    ])
    expect(alert.excerpt).toBe('me liga no (**) *****-****')
  })

  it('resposta que não é lista gera erro de resposta inválida', () => {
    expect(() => toAlerts('erro')).toThrow(MonitoringApiError)
  })
})

describe('maskDigitSequences', () => {
  it('mascara data de nascimento e mantém números curtos', () => {
    expect(maskDigitSequences('nasci em 01/02/1990, faço 30 dias de férias')).toBe(
      'nasci em **/**/****, faço 30 dias de férias',
    )
  })
})

describe('tempo limite', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('cancela a chamada depois de 10 segundos sem resposta', async () => {
    vi.useFakeTimers()
    // fetch falso (sem rede) que só termina quando a chamada é cancelada
    vi.stubGlobal(
      'fetch',
      (_url: string, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
        }),
    )

    const result = fetchGaps()
    const assertion = expect(result).rejects.toMatchObject({ kind: 'timeout' })
    await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS)
    await assertion
  })
})

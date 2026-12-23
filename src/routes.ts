import type { ComponentType } from 'react'
import VisaoGeral from './pages/VisaoGeral'
import Produto from './pages/Produto'
import Fases from './pages/Fases'
import Jornada from './pages/Jornada'
import Arquitetura from './pages/Arquitetura'
import Seguranca from './pages/Seguranca'
import Atendente from './pages/Atendente'
import Base from './pages/Base'
import Governanca from './pages/Governanca'
import Custos from './pages/Custos'
import ProximosPassos from './pages/ProximosPassos'
import MonitoringPage from './features/monitoring/MonitoringPage'
import { monitoring } from './content/monitoring'

export interface Tela {
  path: string
  titulo: string
  componente: ComponentType
}

// Lista única das telas: a ordem define o menu e a paginação
export const telas: Tela[] = [
  { path: '/', titulo: 'Visão geral', componente: VisaoGeral },
  { path: '/produto', titulo: 'Produto', componente: Produto },
  { path: '/fases', titulo: 'Fases', componente: Fases },
  { path: '/jornada', titulo: 'Jornada', componente: Jornada },
  { path: '/arquitetura', titulo: 'Arquitetura', componente: Arquitetura },
  { path: '/seguranca', titulo: 'Segurança', componente: Seguranca },
  { path: '/atendente', titulo: 'Atendente', componente: Atendente },
  { path: '/base', titulo: 'Base', componente: Base },
  { path: '/governanca', titulo: 'Governança', componente: Governanca },
  { path: '/custos', titulo: 'Custos', componente: Custos },
  { path: '/proximos-passos', titulo: 'Próximos passos', componente: ProximosPassos },
]

// Telas de uso do RH: entram no menu, mas ficam fora da paginação da apresentação
export const adminScreens: Tela[] = [
  { path: '/monitoring', titulo: monitoring.menuTitle, componente: MonitoringPage },
]

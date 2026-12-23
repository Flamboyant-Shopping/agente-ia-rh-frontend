import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { adminScreens, telas } from '../routes'
import { topo } from '../content/interface'
import { useApiHealth } from '../hooks/useApiHealth'
import styles from './Topbar.module.css'

export function Topbar() {
  const { pathname } = useLocation()
  // Rota em que o menu do celular foi aberto: navegar para outra fecha o menu sozinho
  const [abertoEm, setAbertoEm] = useState<string | null>(null)
  const aberto = abertoEm === pathname
  const botaoRef = useRef<HTMLButtonElement>(null)

  // Esc fecha o menu e devolve o foco ao botão
  useEffect(() => {
    if (!aberto) return
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setAbertoEm(null)
      botaoRef.current?.focus()
    }
    document.addEventListener('keydown', aoTeclar)
    return () => document.removeEventListener('keydown', aoTeclar)
  }, [aberto])
  const saude = useApiHealth().estado

  const online = saude.tipo === 'ok'
  const rotuloApi =
    saude.tipo === 'carregando'
      ? topo.api.carregando
      : online
        ? `${topo.api.online} · ${topo.camada7(saude.dados.llm)}`
        : topo.api.offline

  return (
    <header className={styles.topbar} data-imprimir="nao">
      <div className={styles.inner}>
        <Link to="/" className={styles.marca}>
          <img
            src="/logo-flamboyant-icone.png"
            alt=""
            width={20}
            height={20}
            onError={(e) => {
              e.currentTarget.hidden = true
            }}
          />
          <span>{topo.marca}</span>
        </Link>

        <button
          ref={botaoRef}
          type="button"
          className={styles.botaoMenu}
          aria-expanded={aberto}
          aria-controls="menu-telas"
          onClick={() => setAbertoEm(aberto ? null : pathname)}
        >
          {topo.menu}
        </button>

        <nav
          id="menu-telas"
          aria-label={topo.rotuloNav}
          className={`${styles.nav} ${aberto ? styles.navAberto : ''}`}
        >
          <ul className={styles.lista}>
            {telas.map((tela) => (
              <li key={tela.path}>
                <NavLink
                  to={tela.path}
                  end
                  onClick={() => setAbertoEm(null)}
                  className={({ isActive }) => `${styles.link} ${isActive ? styles.ativo : ''}`}
                >
                  {tela.titulo}
                </NavLink>
              </li>
            ))}
            {/* Telas do RH, separadas das telas da apresentação */}
            {adminScreens.map((tela, i) => (
              <li key={tela.path} className={i === 0 ? styles.separador : undefined}>
                <NavLink
                  to={tela.path}
                  end
                  onClick={() => setAbertoEm(null)}
                  className={({ isActive }) => `${styles.link} ${isActive ? styles.ativo : ''}`}
                >
                  {tela.titulo}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.status} role="status" title={rotuloApi} aria-label={rotuloApi}>
          <span className={`${styles.ponto} ${online ? styles.pontoOk : ''}`} aria-hidden="true" />
          <span>{topo.api.sigla}</span>
        </div>
      </div>
    </header>
  )
}

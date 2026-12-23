import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Topbar } from './Topbar'
import { Pager } from './Pager'
import { Footer } from './Footer'
import { adminScreens, telas } from '../routes'
import { naoEncontrada, tituloAba } from '../content/interface'
import styles from './AppLayout.module.css'

export function AppLayout() {
  const { pathname } = useLocation()

  // Ao trocar de tela, volta para o topo e atualiza o título da aba
  useEffect(() => {
    window.scrollTo(0, 0)
    const tela = [...telas, ...adminScreens].find((t) => t.path === pathname)
    document.title = tituloAba(tela?.titulo ?? naoEncontrada.titulo)
  }, [pathname])

  return (
    <div className={styles.app}>
      <Topbar />
      <main className={styles.main}>
        <Outlet />
        <Pager />
      </main>
      <Footer />
    </div>
  )
}

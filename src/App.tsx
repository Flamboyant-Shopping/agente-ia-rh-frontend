import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppLayout } from './layout/AppLayout'
import { ApiHealthProvider } from './api/ApiHealthProvider'
import { SimuladorProvider } from './simulador/SimuladorContext'
import NaoEncontrada from './pages/NaoEncontrada'
import { adminScreens, telas } from './routes'

function App() {
  return (
    <ApiHealthProvider>
      <SimuladorProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              {[...telas, ...adminScreens].map(({ path, componente: Componente }) => (
                <Route key={path} path={path} element={<Componente />} />
              ))}
              <Route path="*" element={<NaoEncontrada />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </SimuladorProvider>
    </ApiHealthProvider>
  )
}

export default App

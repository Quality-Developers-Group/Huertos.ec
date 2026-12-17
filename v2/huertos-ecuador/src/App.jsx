import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'
import ErrorRuta from './pages/ErrorRuta'
import { usePresencia } from './hooks/usePresencia'

const Login = lazy(() => import('./pages/Login'))
const Registro = lazy(() => import('./pages/Registro'))
const SeleccionGremio = lazy(() => import('./pages/SeleccionGremio'))
const CrearGremio = lazy(() => import('./pages/CrearGremio'))
const Catalogo = lazy(() => import('./pages/Catalogo'))
const Juego = lazy(() => import('./pages/Juego'))
const Gremio = lazy(() => import('./pages/Gremio'))
const Ministerio = lazy(() => import('./pages/Ministerio'))
const Mapa = lazy(() => import('./pages/Mapa'))

function App() {
  usePresencia()
  return (
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/seleccion-gremio" element={<SeleccionGremio />} />
          <Route path="/crear-gremio" element={<CrearGremio />} />
          <Route path="/catalogo-plantas" element={<Catalogo />} />
          <Route path="/juego" element={<Juego />} />
          <Route path="/gremio" element={<Gremio />} />
          <Route path="/msp" element={<Ministerio />} />
          <Route path="/mapa" element={<Mapa />} />
          <Route path="/foro" element={<Navigate to="/juego" replace />} />
          <Route path="*" element={<ErrorRuta />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App

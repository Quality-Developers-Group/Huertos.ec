import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Registro from './pages/Registro'
import SeleccionGremio from './pages/SeleccionGremio'
import CrearGremio from "./pages/CrearGremio"
import Catalogo from './pages/Catalogo'
import Juego from './pages/Juego'
import Gremio from './pages/Gremio'
import Ministerio from './pages/Ministerio'
import Mapa from './pages/Mapa'
import { usePresencia } from './hooks/usePresencia'

function App() {
  usePresencia()
  return (
    <BrowserRouter>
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
      </Routes>
    </BrowserRouter>
  )
}

export default App

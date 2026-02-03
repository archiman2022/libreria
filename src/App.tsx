import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { MainLayout } from './sw-ui/MainLayout'
import Dashboard from './pages/Dashboard'
import Gantt from './pages/Gantt'
import Cme from './pages/Cme'
import Model from './pages/Model'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/gantt" element={<Gantt />} />
          <Route path="/cme" element={<Cme />} />
          <Route path="/model" element={<Model />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App

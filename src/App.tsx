import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AdminPage from './AdminPage'

function Home() {
  return null
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tt-admin" element={<AdminPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

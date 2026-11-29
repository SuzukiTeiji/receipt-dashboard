import { useState, useEffect } from 'react'
import { getSupabaseClient } from './supabaseClient'
import { Settings as SettingsIcon, Receipt, PlusCircle, LogOut } from 'lucide-react'
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom'
import Settings from './components/Settings'
import Dashboard from './components/Dashboard'
import AddData from './components/AddData'

function AppContent() {
  const navigate = useNavigate()
  const [isConnected, setIsConnected] = useState(!!getSupabaseClient())

  const handleDisconnect = () => {
    localStorage.removeItem('supabase_url')
    localStorage.removeItem('supabase_key')
    setIsConnected(false)
    navigate('/')
  }

  if (!isConnected) {
    return <Settings onConnect={() => setIsConnected(true)} />
  }

  return (
    <div className="container">
      <nav className="navbar">
        <div className="flex items-center gap-2">
          <Receipt size={28} style={{ color: 'var(--accent)' }} />
          <h2 style={{ marginBottom: 0 }}>Receipt Manager</h2>
        </div>
        <div className="nav-links items-center">
          <Link to="/" className="flex items-center gap-2"><Receipt size={18}/> Dashboard</Link>
          <Link to="/add" className="flex items-center gap-2"><PlusCircle size={18}/> Add Data</Link>
          <button className="secondary" onClick={handleDisconnect} style={{ padding: '8px 16px' }}>
            <LogOut size={16}/> Disconnect
          </button>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/add" element={<AddData />} />
      </Routes>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App

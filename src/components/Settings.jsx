import { useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Save, AlertCircle, CheckCircle } from 'lucide-react'

export default function Settings({ onConnect }) {
  const [url, setUrl] = useState(localStorage.getItem('supabase_url') || '')
  const [key, setKey] = useState(localStorage.getItem('supabase_key') || '')
  const [status, setStatus] = useState({ type: '', message: '' })

  const handleTestConnection = async (e) => {
    e.preventDefault()
    setStatus({ type: 'info', message: 'Testing connection...' })

    try {
      const client = createClient(url, key)
      const { data, error } = await client.from('stores').select('*').limit(1)
      
      if (error) throw error

      localStorage.setItem('supabase_url', url)
      localStorage.setItem('supabase_key', key)
      setStatus({ type: 'success', message: 'Connection successful! Settings saved.' })
      
      setTimeout(() => {
        onConnect()
      }, 1500)
    } catch (error) {
      setStatus({ type: 'error', message: `Connection failed: ${error.message}` })
    }
  }

  return (
    <div className="container" style={{ maxWidth: '600px', marginTop: '10vh' }}>
      <div className="glass-panel">
        <h2 className="flex items-center gap-2">
          <Save size={24} className="text-accent" />
          Connection Settings
        </h2>
        <p className="text-muted mb-4">
          Enter your Supabase credentials. These are saved locally in your browser.
        </p>
        
        <form onSubmit={handleTestConnection}>
          <label>Project URL</label>
          <input 
            type="url" 
            value={url} 
            onChange={e => setUrl(e.target.value)}
            placeholder="https://xxxx.supabase.co"
            required
          />
          
          <label>Publishable Key (anon key)</label>
          <input 
            type="password" 
            value={key} 
            onChange={e => setKey(e.target.value)}
            placeholder="eyJh..."
            required
          />
          
          <button type="submit" style={{ width: '100%' }}>
            Save & Test Connection
          </button>
        </form>

        {status.message && (
          <div className={`mt-4 flex items-center gap-2 ${status.type === 'error' ? 'text-danger' : status.type === 'success' ? 'text-success' : 'text-muted'}`}>
            {status.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
            {status.message}
          </div>
        )}
      </div>
    </div>
  )
}

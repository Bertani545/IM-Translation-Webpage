import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import { AuthProvider } from './supabase/AuthContext.tsx'
import './index.css'

import App from './App.tsx'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <StrictMode>
      <AuthProvider>
        <App />
      </AuthProvider>
  </StrictMode>,
)

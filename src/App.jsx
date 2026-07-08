import { useState } from 'react'
import Dashboard from './components/Dashboard'
import Portfolio from './components/Portfolio'

const tabs = [
  { id: 'dashboard', label: 'Gastos e Ingresos', icon: '📊' },
  { id: 'portfolio', label: 'Portafolio', icon: '📈' },
]

export default function App() {
  const [tab, setTab] = useState('dashboard')

  return (
    <div className="min-h-screen flex">
      <nav className="w-60 bg-gray-900 border-r border-gray-800 p-4 flex flex-col">
        <h1 className="text-lg font-bold mb-6 flex items-center gap-2">
          <span className="text-2xl">💰</span>
          Gestor Finanzas
        </h1>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
              tab === t.id
                ? 'bg-emerald-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}
          >
            <span>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>

      <main className="flex-1 p-6 overflow-auto">
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'portfolio' && <Portfolio />}
      </main>
    </div>
  )
}

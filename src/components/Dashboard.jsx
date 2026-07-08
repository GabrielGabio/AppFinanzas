import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6', '#ec4899', '#14b8a6', '#f97316']

export default function Dashboard() {
  const [movimientos, setMovimientos] = useState([])
  const [resumen, setResumen] = useState({ ingresos: 0, gastos: 0, balance: 0, porCategoria: [] })
  const [form, setForm] = useState({ tipo: 'gasto', monto: '', categoria: '', descripcion: '', fecha: new Date().toISOString().slice(0,10) })
  const [categorias, setCategorias] = useState([])
  const [filtroMes, setFiltroMes] = useState(String(new Date().getMonth() + 1).padStart(2, '0'))
  const [filtroAnio] = useState(String(new Date().getFullYear()))

  useEffect(() => { fetchCategorias() }, [])
  useEffect(() => { fetchMovimientos(); fetchResumen() }, [filtroMes, filtroAnio])

  const api = (path, opts = {}) => fetch(path, { headers: { 'Content-Type': 'application/json' }, ...opts })

  const fetchCategorias = async () => {
    const res = await api('/api/categorias')
    setCategorias(await res.json())
  }

  const fetchMovimientos = async () => {
    const desde = `${filtroAnio}-${filtroMes}-01`
    const hasta = `${filtroAnio}-${filtroMes}-31`
    const res = await api(`/api/movimientos?desde=${desde}&hasta=${hasta}`)
    setMovimientos(await res.json())
  }

  const fetchResumen = async () => {
    const res = await api(`/api/movimientos/resumen?mes=${filtroMes}&año=${filtroAnio}`)
    setResumen(await res.json())
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.monto || !form.categoria) return
    await api('/api/movimientos', {
      method: 'POST',
      body: JSON.stringify(form),
    })
    setForm(f => ({ ...f, monto: '', descripcion: '' }))
    fetchMovimientos()
    fetchResumen()
  }

  const handleDelete = async id => {
    await api(`/api/movimientos/${id}`, { method: 'DELETE' })
    fetchMovimientos()
    fetchResumen()
  }

  const catFiltradas = categorias.filter(c => c.tipo === form.tipo)

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Gastos e Ingresos</h2>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-800 rounded-xl p-4">
          <p className="text-sm text-gray-400">Ingresos</p>
          <p className="text-2xl font-bold text-emerald-400">${resumen.ingresos.toFixed(2)}</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-4">
          <p className="text-sm text-gray-400">Gastos</p>
          <p className="text-2xl font-bold text-red-400">${resumen.gastos.toFixed(2)}</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-4">
          <p className="text-sm text-gray-400">Balance</p>
          <p className={`text-2xl font-bold ${resumen.balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            ${resumen.balance.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-xl p-4">
          <h3 className="font-semibold mb-3">Gastos por Categoría</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={resumen.porCategoria} dataKey="total" nameKey="categoria" cx="50%" cy="50%" outerRadius={80}>
                {resumen.porCategoria.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gray-800 rounded-xl p-4">
          <h3 className="font-semibold mb-3">Agregar Movimiento</h3>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex gap-2">
              {['gasto', 'ingreso'].map(t => (
                <button key={t} type="button" onClick={() => { setForm(f => ({ ...f, tipo: t, categoria: '' })) }}
                  className={`flex-1 py-2 rounded-lg font-medium text-sm ${form.tipo === t ? (t === 'gasto' ? 'bg-red-500' : 'bg-emerald-500') : 'bg-gray-700 text-gray-400'}`}>
                  {t === 'gasto' ? '💸 Gasto' : '💰 Ingreso'}
                </button>
              ))}
            </div>
            <input type="number" step="0.01" placeholder="Monto" value={form.monto} onChange={e => setForm(f => ({ ...f, monto: e.target.value }))}
              className="w-full bg-gray-700 rounded-lg px-3 py-2 text-sm" required />
            <select value={form.categoria} onChange={e => setForm(f => ({ ...f, categoria: e.target.value }))}
              className="w-full bg-gray-700 rounded-lg px-3 py-2 text-sm" required>
              <option value="">Categoría</option>
              {catFiltradas.map(c => <option key={c.id} value={c.nombre}>{c.nombre}</option>)}
            </select>
            <input type="text" placeholder="Descripción (opcional)" value={form.descripcion} onChange={e => setForm(f => ({ ...f, descripcion: e.target.value }))}
              className="w-full bg-gray-700 rounded-lg px-3 py-2 text-sm" />
            <input type="date" value={form.fecha} onChange={e => setForm(f => ({ ...f, fecha: e.target.value }))}
              className="w-full bg-gray-700 rounded-lg px-3 py-2 text-sm" />
            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 py-2 rounded-lg font-medium">
              Agregar
            </button>
          </form>
        </div>
      </div>

      <div className="bg-gray-800 rounded-xl">
        <div className="p-4 border-b border-gray-700 flex items-center gap-3">
          <h3 className="font-semibold">Movimientos</h3>
          <select value={filtroMes} onChange={e => setFiltroMes(e.target.value)} className="bg-gray-700 rounded px-2 py-1 text-sm">
            {['01','02','03','04','05','06','07','08','09','10','11','12'].map(m => (
              <option key={m} value={m}>{['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'][+m-1]}</option>
            ))}
          </select>
        </div>
        <div className="divide-y divide-gray-700">
          {movimientos.map(m => (
            <div key={m.id} className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <span className={m.tipo === 'gasto' ? 'text-red-400' : 'text-emerald-400'}>
                  {m.tipo === 'gasto' ? '💸' : '💰'}
                </span>
                <div>
                  <p className="font-medium">{m.categoria}</p>
                  <p className="text-xs text-gray-500">{m.descripcion || m.fecha}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`font-semibold ${m.tipo === 'gasto' ? 'text-red-400' : 'text-emerald-400'}`}>
                  {m.tipo === 'gasto' ? '-' : '+'}${m.monto.toFixed(2)}
                </span>
                <button onClick={() => handleDelete(m.id)} className="text-gray-600 hover:text-red-400 text-xs">✕</button>
              </div>
            </div>
          ))}
          {movimientos.length === 0 && (
            <p className="text-center text-gray-500 py-8">No hay movimientos este mes</p>
          )}
        </div>
      </div>
    </div>
  )
}

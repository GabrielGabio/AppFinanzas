import { useState, useEffect } from 'react'

export default function Portfolio() {
  const [inversiones, setInversiones] = useState([])
  const [form, setForm] = useState({ simbolo: '', nombre: '', cantidad: '', precio_compra: '', moneda: 'USD' })

  useEffect(() => { fetchInversiones() }, [])

  const api = (path, opts = {}) => fetch(path, { headers: { 'Content-Type': 'application/json' }, ...opts })

  const fetchInversiones = async () => {
    const res = await api('/api/inversiones')
    setInversiones(await res.json())
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.simbolo || !form.cantidad || !form.precio_compra) return
    await api('/api/inversiones', {
      method: 'POST',
      body: JSON.stringify({ ...form, cantidad: +form.cantidad, precio_compra: +form.precio_compra }),
    })
    setForm({ simbolo: '', nombre: '', cantidad: '', precio_compra: '', moneda: 'USD' })
    fetchInversiones()
  }

  const handleDelete = async id => {
    await api(`/api/inversiones/${id}`, { method: 'DELETE' })
    fetchInversiones()
  }

  const totalInvertido = inversiones.reduce((s, i) => s + i.cantidad * i.precio_compra, 0)
  const totalActual = inversiones.reduce((s, i) => s + i.cantidad * (i.precio_actual || i.precio_compra), 0)
  const ganancia = totalActual - totalInvertido
  const gananciaPorc = totalInvertido > 0 ? (ganancia / totalInvertido * 100) : 0

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Portafolio de Inversiones</h2>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-800 rounded-xl p-4">
          <p className="text-sm text-gray-400">Total Invertido</p>
          <p className="text-2xl font-bold text-white">${totalInvertido.toFixed(2)}</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-4">
          <p className="text-sm text-gray-400">Valor Actual</p>
          <p className="text-2xl font-bold text-blue-400">${totalActual.toFixed(2)}</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-4">
          <p className="text-sm text-gray-400">Ganancia / Pérdida</p>
          <p className={`text-2xl font-bold ${ganancia >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {ganancia >= 0 ? '+' : ''}{ganancia.toFixed(2)} ({gananciaPorc >= 0 ? '+' : ''}{gananciaPorc.toFixed(1)}%)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-xl p-4">
          <h3 className="font-semibold mb-3">Agregar Inversión</h3>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input type="text" placeholder="Símbolo (ej: AAPL)" value={form.simbolo} onChange={e => setForm(f => ({ ...f, simbolo: e.target.value.toUpperCase() }))}
              className="w-full bg-gray-700 rounded-lg px-3 py-2 text-sm" required />
            <input type="text" placeholder="Nombre (ej: Apple Inc.)" value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
              className="w-full bg-gray-700 rounded-lg px-3 py-2 text-sm" />
            <input type="number" step="0.0001" placeholder="Cantidad" value={form.cantidad} onChange={e => setForm(f => ({ ...f, cantidad: e.target.value }))}
              className="w-full bg-gray-700 rounded-lg px-3 py-2 text-sm" required />
            <input type="number" step="0.01" placeholder="Precio de compra" value={form.precio_compra} onChange={e => setForm(f => ({ ...f, precio_compra: e.target.value }))}
              className="w-full bg-gray-700 rounded-lg px-3 py-2 text-sm" required />
            <select value={form.moneda} onChange={e => setForm(f => ({ ...f, moneda: e.target.value }))}
              className="w-full bg-gray-700 rounded-lg px-3 py-2 text-sm">
              <option value="USD">USD</option>
              <option value="ARS">ARS</option>
              <option value="EUR">EUR</option>
            </select>
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 py-2 rounded-lg font-medium">
              Agregar
            </button>
          </form>
        </div>

        <div className="bg-gray-800 rounded-xl p-4">
          <h3 className="font-semibold mb-3">Distribución</h3>
          {inversiones.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">Agregá tu primera inversión</p>
          ) : (
            <div className="space-y-3">
              {inversiones.map(inv => {
                const valorActual = inv.cantidad * (inv.precio_actual || inv.precio_compra)
                const costo = inv.cantidad * inv.precio_compra
                const ret = ((valorActual - costo) / costo * 100)
                return (
                  <div key={inv.id} className="bg-gray-700 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <div>
                        <span className="font-semibold">{inv.simbolo}</span>
                        <span className="text-gray-400 text-sm ml-2">{inv.nombre}</span>
                      </div>
                      <button onClick={() => handleDelete(inv.id)} className="text-gray-500 hover:text-red-400 text-xs">✕</button>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">{inv.cantidad} × ${inv.precio_compra}</span>
                      <span className={ret >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                        ${valorActual.toFixed(2)} ({ret >= 0 ? '+' : ''}{ret.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

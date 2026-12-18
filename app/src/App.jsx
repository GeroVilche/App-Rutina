import './App.css'
import Tarea from './components/Tarea.jsx'
import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase.js'
import Login from './components/Login.jsx'
import NuevaTarea from './components/NuevaTarea.jsx'
import { diaDeLaApp } from './lib/fechas.js'

function App() {
  const [sesion, setSesion] = useState(null)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((evento, nuevaSesion) => {
      setSesion(nuevaSesion)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const [tareas, setTareas] = useState([])
  const [completadas, setCompletadas] = useState([])
  const [saldo, setSaldo] = useState(0)

  useEffect(() => {
    if (!sesion) return

    async function cargarTareas() {
      const { data, error } = await supabase
        .from('tareas')
        .select('*')
        .eq('activa', true)
        .order('creado_en')

      if (error) {
        console.error(error)
        return
      }
      setTareas(data)

      const respuesta = await supabase
        .from('cumplimientos')
        .select('tarea_id')
        .eq('fecha', diaDeLaApp())

      if (respuesta.error) {
        console.error(respuesta.error)
        return
      }
      setCompletadas(respuesta.data.map((cumplimiento) => cumplimiento.tarea_id))

      const movimientos = await supabase
        .from('movimientos')
        .select('cantidad')

      if (movimientos.error) {
        console.error(movimientos.error)
        return
      }
      setSaldo(movimientos.data.reduce((suma, movimiento) => suma + movimiento.cantidad, 0))
    }

    cargarTareas()
  }, [sesion])

  async function alternarTarea(tarea) {
    if (completadas.includes(tarea.id)) {
      const { error } = await supabase
        .from('cumplimientos')
        .delete()
        .eq('tarea_id', tarea.id)
        .eq('fecha', diaDeLaApp())

      if (error) {
        console.error(error)
        return
      }

      const respuestaMovimiento = await supabase
        .from('movimientos')
        .insert({
          usuario_id: sesion.user.id,
          cantidad: -tarea.monedas,
          motivo: 'tarea',
          fecha: diaDeLaApp(),
        })
      
      if (respuestaMovimiento.error) {
        console.error(respuestaMovimiento.error)
        return
      }

      setCompletadas(completadas.filter((idCompletado) => idCompletado !== tarea.id))
      setSaldo(saldo - tarea.monedas)

    } else {
      const { data: cumplimiento, error } = await supabase
        .from('cumplimientos')
        .insert({
          usuario_id: sesion.user.id,
          tarea_id: tarea.id,
          fecha: diaDeLaApp(),
          monedas_ganadas: tarea.monedas,
        })
        .select()
        .single()

      if (error) {
        console.error(error)
        return
      }

      const respuestaMovimiento = await supabase
        .from('movimientos')
        .insert({
            usuario_id: sesion.user.id,
            cantidad: tarea.monedas,
            motivo: 'tarea',
            cumplimiento_id: cumplimiento.id,
            fecha: diaDeLaApp(),
        })

      if (respuestaMovimiento.error) {
        console.error(respuestaMovimiento.error)
        return
      }

      setCompletadas([...completadas, tarea.id])
      setSaldo(saldo + tarea.monedas)
    }
  }

  const totalMonedas = tareas
    .filter((tarea) => completadas.includes(tarea.id))
    .reduce((suma, tarea) => suma + tarea.monedas, 0)

  if (!sesion) {
    return <Login />
  }
  return (
    <>
      <h1>Hoy</h1>
        <NuevaTarea
          usuarioId={sesion.user.id}
          onTareaCreada={(tareaNueva) => setTareas([...tareas, tareaNueva])}
        />
      <button onClick={() => supabase.auth.signOut()}>Cerrar sesión</button>
      <p>Monedas de hoy: {totalMonedas}</p>
      <p>Saldo: {saldo} monedas</p>
      <ul>
        {tareas.map((tarea) => (
          <Tarea  
              key={tarea.id} 
              nombre={tarea.nombre} 
              monedas={tarea.monedas} 
              completada={completadas.includes(tarea.id)}
              onToggle={() => alternarTarea(tarea)} 
          />
        ))}
      </ul>
    </>
  )
}

export default App

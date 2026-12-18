import './App.css'
import Tarea from './components/Tarea.jsx'
import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase.js'
import Login from './components/Login.jsx'
import NuevaTarea from './components/NuevaTarea.jsx'

function App() {
  const [sesion, setSesion] = useState(null)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((evento, nuevaSesion) => {
      setSesion(nuevaSesion)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const [tareas, setTareas] = useState([])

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
    }

    cargarTareas()
  }, [sesion])

  const [completadas, setCompletadas] = useState([])
  function alternarTarea(id) {
    if (completadas.includes(id)) {
      setCompletadas(completadas.filter((idCompletado) => idCompletado !== id))
    } else {
      setCompletadas([...completadas, id])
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
      <ul>
        {tareas.map((tarea) => (
          <Tarea  
              key={tarea.id} 
              nombre={tarea.nombre} 
              monedas={tarea.monedas} 
              completada={completadas.includes(tarea.id)}
              onToggle={() => alternarTarea(tarea.id)} 
          />
        ))}
      </ul>
    </>
  )
}

export default App

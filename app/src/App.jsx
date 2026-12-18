import './App.css'
import Tarea from './components/Tarea.jsx'
import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase.js'
import Login from './components/Login.jsx'

const tareas = [
  { id: 1, nombre: "Levantarme a horario", monedas: 30 },
  { id: 2, nombre: "Bloque de proyecto", monedas: 25 },
  { id: 3, nombre: "Cepillarme los dientes", monedas: 5 },
  { id: 4, nombre: "Limpiar la cocina", monedas: 15 },
]

function App() {
  const [sesion, setSesion] = useState(null)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((evento, nuevaSesion) => {
      setSesion(nuevaSesion)
    })
    return () => data.subscription.unsubscribe()
  }, [])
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

  async function probarConexion() {
    const { data, error } = await supabase.from('tareas').select('*')
    console.log('data:', data)
    console.log('error:', error)
  }
  if (!sesion) {
    return <Login />
  }
  return (
    <>
      <h1>Hoy</h1>
      <button onClick={probarConexion}>Probar conexión</button>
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

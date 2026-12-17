import './App.css'
import Tarea from './components/Tarea.jsx'

const tareas = [
  { id: 1, nombre: "Levantarme a horario", monedas: 30 },
  { id: 2, nombre: "Bloque de proyecto", monedas: 25 },
  { id: 3, nombre: "Cepillarme los dientes", monedas: 5 },
  { id: 4, nombre: "Limpiar la cocina", monedas: 15 },
]

function App() {
  return (
    <>
      <h1>Hoy</h1>
      <ul>
        {tareas.map((tarea) => (
          <Tarea key={tarea.id} nombre={tarea.nombre} monedas={tarea.monedas} />
        ))}
      </ul>
    </>
  )
}

export default App

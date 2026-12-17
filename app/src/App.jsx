import './App.css'
import Tarea from './components/Tarea.jsx'

function App() {
  return (
    <>
      <h1>Hoy</h1>
      <ul>
        <Tarea nombre="Levantarme a horario" monedas={30} />
        <Tarea nombre="Bloque de proyecto" monedas={25} />
        <Tarea nombre="Cepillarme los dientes" monedas={5} />
      </ul>
    </>
  )
}

export default App

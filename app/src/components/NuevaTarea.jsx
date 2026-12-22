import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { diaDeLaApp } from '../lib/fechas.js'

function NuevaTarea({ usuarioId, onTareaCreada }) {
    const [nombre, setNombre] = useState('')
    const [monedas, setMonedas] = useState('5')
    const [frecuencia, setFrecuencia] = useState('diaria')
    const [error, setError] = useState(null)


    async function crearTarea(evento) {
        evento.preventDefault()
        if (nombre.trim() === '') return

        const { data, error } = await supabase
            .from('tareas')
            .insert({
                usuario_id: usuarioId,
                nombre: nombre.trim(),
                monedas: Number(monedas),
                frecuencia: frecuencia,
                fecha: diaDeLaApp(),
            })
            .select()
            .single()

        if (error) {
            setError(error.message)
            return
        }

        onTareaCreada(data)
        setNombre('')
        setError(null)
    }

    return (
        <form onSubmit={crearTarea}>
            <input 
                type="text"
                placeholder='Nueva tarea' 
                value={nombre}
                onChange={(evento) => setNombre(evento.target.value)}
            />
            <select value={monedas} onChange={(evento) => setMonedas(evento.target.value)}>
                <option value="0">Sin monedas</option>
                <option value="5">Hábito chico (5)</option>
                <option value="15">Casa (15)</option>
                <option value="25">Bloque de 1hs (25)</option>
                <option value="30">Levantarse a horario (30)</option>
                <option value="60">Difícil (60)</option>
            </select>
            <select 
                value={frecuencia} 
                onChange={(evento) => {
                    setFrecuencia(evento.target.value)
                    if (evento.target.value === 'unica') {
                        setMonedas('0')
                    }
                }}
            >
                <option value="diaria">Todos los días</option>
                <option value="unica">Compromiso (Solo hoy)</option>
            </select>
            <button type='submit'>Agregar</button>
            {error && <p>{error}</p>}
        </form>
    )
}

export default NuevaTarea
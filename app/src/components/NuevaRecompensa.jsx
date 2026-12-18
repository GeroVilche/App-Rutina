import { useState } from "react";
import { supabase } from "../lib/supabase.js";

function NuevaRecompensa({ usuarioId, onRecompensaCreada}) {
    const [nombre, setNombre] = useState('')
    const [costo, setCosto] = useState('')
    const [error, setError] = useState(null)


    async function crearRecompensa(evento) {
        evento.preventDefault()
        if (nombre.trim() === '') return

        const { data, error } = await supabase
            .from('recompensas')
            .insert({
                usuario_id: usuarioId,
                nombre: nombre.trim(),
                costo: Number(costo),
            })
            .select()
            .single()
        
        if (error) {
            setError(error.message)
            return
        }

        onRecompensaCreada(data)
        setNombre('')
        setCosto('')
        setError(null)
    }

    return (
        <form onSubmit={crearRecompensa}>
            <input 
                type="text"
                placeholder="Nueva Recompensa" 
                value={nombre}
                onChange={(evento) => setNombre(evento.target.value)}
            />
            <input 
                type="number"
                placeholder="Costo de la recompensa" 
                value={costo}
                onChange={(evento) => setCosto(evento.target.value)}
            />
            <button type="submit">Agregar</button>
            {error && <p>{error}</p>}
        </form>
    )
}

export default NuevaRecompensa
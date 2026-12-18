import { useState } from "react";
import { supabase } from '../lib/supabase.js'

function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState(null)

    async function iniciarSesion(evento) {
        evento.preventDefault()
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) {
            setError(error.message)
        }
    }

    return (
        <form onSubmit={iniciarSesion}>
            <h1>Iniciar sesión</h1>
            <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
            />
            <input 
                type="password" 
                placeholder="Contraseña"
                value={password}
                onChange={(evento) => setPassword(evento.target.value)}
            />
            <button type="submit">Entrar</button>
            {error && <p>{error}</p>}
        </form>
    )
}

export default Login
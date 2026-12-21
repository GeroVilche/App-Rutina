import './App.css'
import Tarea from './components/Tarea.jsx'
import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase.js'
import Login from './components/Login.jsx'
import NuevaTarea from './components/NuevaTarea.jsx'
import { diaDeLaApp } from './lib/fechas.js'
import NuevaRecompensa from './components/NuevaRecompensa.jsx'
import Recompensa from './components/Recompensa.jsx'
import { tocaHoy } from './lib/tareas.js'
import { calcularRacha } from './lib/rachas.js'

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
  const [recompensas, setRecompensas] = useState([])
  const [historial, setHistorial] = useState([])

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

      const respuestaRecompensas = await supabase
        .from('recompensas')
        .select('*')
        .eq('activa', true)
        .order('costo')

      if (respuestaRecompensas.error) {
        console.error(respuestaRecompensas.error)
        return
      }
      setRecompensas(respuestaRecompensas.data)

      const respuestaHistorial = await supabase
      .from('cumplimientos')
      .select('tarea_id, fecha')
      .lt('fecha', diaDeLaApp())

      if (respuestaHistorial.error) {
        console.error(respuestaHistorial.error)
        return
      }
      setHistorial(respuestaHistorial.data)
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

      if (tarea.monedas > 0) {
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

    if (tarea.monedas > 0) {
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
    }

      setCompletadas([...completadas, tarea.id])
      setSaldo(saldo + tarea.monedas)
    }
  }

  async function comprarRecompensa(recompensa) {
    if (saldo < recompensa.costo) return

    const { data: canje, error } = await supabase
      .from('canjes')
      .insert({
        usuario_id: sesion.user.id,
        recompensa_id: recompensa.id,
        costo_pagado: recompensa.costo,
        fecha: diaDeLaApp(),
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
        cantidad: -recompensa.costo,
        motivo: 'canje',
        canje_id: canje.id,
        fecha: diaDeLaApp(),
      })

    if (respuestaMovimiento.error) {
      console.error(respuestaMovimiento.error)
      return
    }

    setSaldo(saldo - recompensa.costo)
  }

  const tareasDeHoy = tareas.filter((tarea) => tocaHoy(tarea, diaDeLaApp()))

  function rachaDe(tarea) {
    const fechas = historial
      .filter((cumplimiento) => cumplimiento.tarea_id === tarea.id)
      .map((cumplimiento) => cumplimiento.fecha)
    return calcularRacha(fechas, completadas.includes(tarea.id), diaDeLaApp()) 
  }

  const totalMonedas = tareasDeHoy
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
        {tareasDeHoy.map((tarea) => (
          <Tarea  
              key={tarea.id} 
              nombre={tarea.nombre} 
              monedas={tarea.monedas} 
              completada={completadas.includes(tarea.id)}
              onToggle={() => alternarTarea(tarea)} 
              racha={tarea.frecuencia === 'diaria' ? rachaDe(tarea) : 0} 
          />
        ))}
      </ul>
      <h2>Tienda</h2>
        <NuevaRecompensa 
          usuarioId={sesion.user.id}
          onRecompensaCreada={(recompensaNueva) => setRecompensas([...recompensas, recompensaNueva])}
        />
        <ul>
          {recompensas.map((recompensa) => (
            <Recompensa 
              key={recompensa.id}
              nombre={recompensa.nombre}
              costo={recompensa.costo}
              puedeComprar={saldo >= recompensa.costo}
              onComprar={() => comprarRecompensa(recompensa)}
            />
          ))}
        </ul>
    </>
  )
}

export default App

import './App.css'
import Tarea from './components/Tarea.jsx'
import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase.js'
import Login from './components/Login.jsx'
import NuevaTarea from './components/NuevaTarea.jsx'
import { diaDeLaApp } from './lib/fechas.js'
import NuevaRecompensa from './components/NuevaRecompensa.jsx'
import Recompensa from './components/Recompensa.jsx'
import { tocaHoy, calificarDia } from './lib/tareas.js'
import { calcularRacha } from './lib/rachas.js'

const PORCENTAJE_DIA_CUMPLIDO = 0.7

function App() {
  const [sesion, setSesion] = useState(null)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((evento, nuevaSesion) => {
      setSesion(nuevaSesion)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const [tareas, setTareas] = useState([])
  const [cumplimientosHoy, setCumplimientosHoy] = useState([])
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
        .select('tarea_id, numero, monedas_ganadas')
        .eq('fecha', diaDeLaApp())

      if (respuesta.error) {
        console.error(respuesta.error)
        return
      }
      setCumplimientosHoy(respuesta.data)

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

  async function sumarVez(tarea) {
    const veces = vecesHoy(tarea)
    if (veces >= tarea.maximo) return

    const numero = veces + 1
    const monedas = numero <= tarea.meta ? tarea.monedas : tarea.monedas_extra

    const { data: cumplimiento, error } = await supabase
      .from('cumplimientos')
      .insert({
        usuario_id: sesion.user.id,
        tarea_id: tarea.id,
        fecha: diaDeLaApp(),
        numero: numero,
        monedas_ganadas: monedas,
      })
      .select()
      .single()

    if (error) {
      console.error(error)
      return
    }

    if (monedas > 0) {
      const respuestaMovimiento = await supabase
        .from('movimientos')
        .insert({
          usuario_id: sesion.user.id,
          cantidad: monedas,
          motivo: 'tarea',
          cumplimiento_id: cumplimiento.id,
          fecha: diaDeLaApp(),
        })

      if (respuestaMovimiento.error) {
        console.error(respuestaMovimiento.error)
        return
      }
    }

    setCumplimientosHoy([...cumplimientosHoy, cumplimiento])
    setSaldo(saldo + monedas)
  }

  async function restarVez(tarea) {
    const veces = vecesHoy(tarea)
    if (veces === 0) return

    const ultimo = cumplimientosHoy.find(
      (cumplimiento) => cumplimiento.tarea_id === tarea.id && cumplimiento.numero === veces
    )

    const { error } = await supabase
      .from('cumplimientos')
      .delete()
      .eq('tarea_id', tarea.id)
      .eq('fecha', diaDeLaApp())
      .eq('numero', veces)

    if (error) {
      console.error(error)
      return
    }

    if (ultimo.monedas_ganadas > 0) {
      const respuestaMovimiento = await supabase
        .from('movimientos')
        .insert({
          usuario_id: sesion.user.id,
          cantidad: -ultimo.monedas_ganadas,
          motivo: 'tarea',
          fecha: diaDeLaApp(),
        })

      if (respuestaMovimiento.error) {
        console.error(respuestaMovimiento.error)
        return
      }
    }

    setCumplimientosHoy(cumplimientosHoy.filter((cumplimiento) => cumplimiento !== ultimo))
    setSaldo(saldo - ultimo.monedas_ganadas)
  }

  function alternarTarea(tarea) {
    if (estaCumplida(tarea)) {
      restarVez(tarea)
    } else {
      sumarVez(tarea)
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

  const habitosDeHoy = tareasDeHoy.filter((tarea) => tarea.frecuencia !== 'unica')
  const compromisosDeHoy = tareasDeHoy.filter((tarea) => tarea.frecuencia === 'unica')
  const habitosCumplidos = habitosDeHoy.filter((tarea) => estaCumplida(tarea)).length
  const porcentajeDelDia = habitosDeHoy.length === 0
    ? 0
    : Math.round((habitosCumplidos / habitosDeHoy.length) * 100)
  const habitosNecesarios = Math.round(habitosDeHoy.length * PORCENTAJE_DIA_CUMPLIDO)
  const habitosQueFaltan = habitosNecesarios - habitosCumplidos
  const calificacion = calificarDia(habitosCumplidos, habitosNecesarios, habitosDeHoy.length)

  function rachaDe(tarea) {
    const filas = historial.filter((cumplimiento) => cumplimiento.tarea_id === tarea.id)

    const vecesPorDia = {}
    for (const fila of filas) {
      vecesPorDia[fila.fecha] = (vecesPorDia[fila.fecha] || 0) + 1
    }

    const fechasCumplidas = Object.keys(vecesPorDia).filter(
      (fecha) => vecesPorDia[fecha] >= tarea.meta
    )

    return calcularRacha(fechasCumplidas, estaCumplida(tarea), diaDeLaApp())
  }

  function vecesHoy(tarea) {
    return cumplimientosHoy.filter((cumplimiento) => cumplimiento.tarea_id === tarea.id).length
  }

  function estaCumplida(tarea) {
    return vecesHoy(tarea) >= tarea.meta
  }

  const totalMonedas = cumplimientosHoy.reduce(
    (suma, cumplimiento) => suma + cumplimiento.monedas_ganadas,
    0
  )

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
      <p>Hábitos: {habitosCumplidos} de {habitosDeHoy.length} - meta del día: {habitosNecesarios}</p>
      {habitosQueFaltan > 0 && <p>Te faltan {habitosQueFaltan} para cumplir el día</p>}
      {calificacion && <p>{calificacion}</p>}

      <h2>Hábitos</h2>
      <ul>
        {habitosDeHoy.map((tarea) => (
          <Tarea
            key={tarea.id}
            nombre={tarea.nombre}
            monedas={tarea.monedas}
            completada={estaCumplida(tarea)}
            onToggle={() => alternarTarea(tarea)}
            racha={tarea.frecuencia === 'diaria' ? rachaDe(tarea) : 0}
            veces={vecesHoy(tarea)}
            meta={tarea.meta}
            maximo={tarea.maximo}
            onSumar={() => sumarVez(tarea)}
            onRestar={() => restarVez(tarea)}
          />
        ))}
      </ul>
      <h2>Compromisos</h2>
      <ul>
        {compromisosDeHoy.map((tarea) => (
          <Tarea
            key={tarea.id}
            nombre={tarea.nombre}
            monedas={tarea.monedas}
            completada={estaCumplida(tarea)}
            onToggle={() => alternarTarea(tarea)}
            racha={tarea.frecuencia === 'diaria' ? rachaDe(tarea) : 0}
            veces={vecesHoy(tarea)}
            meta={tarea.meta}
            maximo={tarea.maximo}
            onSumar={() => sumarVez(tarea)}
            onRestar={() => restarVez(tarea)}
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

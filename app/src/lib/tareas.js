export function tocaHoy(tarea, hoy) {
    if (tarea.frecuencia === 'diaria') return true
    if (tarea.frecuencia === 'unica') return tarea.fecha === hoy
    return true
}
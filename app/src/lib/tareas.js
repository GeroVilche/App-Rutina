export function tocaHoy(tarea, hoy) {
    if (tarea.frecuencia === 'diaria') return true
    if (tarea.frecuencia === 'unica') return tarea.fecha === hoy
    return true
}

export function calificarDia(cumplidos, necesarios, total) {
    if (total === 0) return null
    if (cumplidos < necesarios) return null

    const porcentaje = cumplidos / total
    if (porcentaje === 1) return '¡Perfecto!'
    if (porcentaje >= 0.9) return 'Excelente'
    if (porcentaje >= 0.8) return 'Muy bien'
    return 'Día cumplido'
}
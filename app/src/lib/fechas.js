export function diaDeLaApp() {
    const ahora = new Date()
    ahora.setHours(ahora.getHours() - 4)
    return ahora.toLocaleDateString('en-CA')
}

export function diaAnterior(fecha) {
    const dia = new Date(fecha + 'T12:00:00')
    dia.setDate(dia.getDate() - 1)
    return dia.toLocaleDateString('en-CA')
}

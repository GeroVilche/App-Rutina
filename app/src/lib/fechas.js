export function diaDeLaApp() {
    const ahora = new Date()
    ahora.setHours(ahora.getHours() - 4)
    return ahora.toLocaleDateString('en-CA')
}
import { diaAnterior } from "./fechas.js";

export function calcularRacha(fechasPasadas, completadaHoy, hoy) {
    let racha = completadaHoy ? 1 : 0
    let dia = diaAnterior(hoy)

    while (fechasPasadas.includes(dia)) {
        racha = racha + 1
        dia = diaAnterior(dia)
    }

    return racha
}
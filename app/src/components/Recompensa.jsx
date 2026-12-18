function Recompensa ({ nombre, costo, puedeComprar, onComprar }) {

    return (
        <li>
            {nombre} - {costo} monedas
            <button disabled={!puedeComprar} onClick={onComprar}>Comprar</button>
        </li>
    )
}

export default Recompensa
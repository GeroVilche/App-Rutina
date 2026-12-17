function Tarea ({ nombre, monedas }) {
    return (
        <li>
            <input type="checkbox" />
            {nombre} | +{monedas}
        </li>
    )
}

export default Tarea
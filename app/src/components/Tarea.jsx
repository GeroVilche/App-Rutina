function Tarea ({ nombre, monedas, completada, onToggle}) {

    return (
        <li>
            <input
                type="checkbox"
                checked={completada}
                onChange={onToggle}
            />
            {nombre}, +{monedas}  {completada ? "✅" : ""}
        </li>
    )
}

export default Tarea
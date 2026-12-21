function Tarea ({ nombre, monedas, completada, onToggle, racha }) {

    return (
        <li>
            <input
                type="checkbox"
                checked={completada}
                onChange={onToggle}
            />
            {nombre} {monedas > 0 && <span>+{monedas}</span>}  {completada ? "✅" : ""}
            {racha > 0 && <span> 🔥 {racha}</span>}
        </li>
    )
}

export default Tarea
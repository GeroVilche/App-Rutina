function Tarea({ nombre, monedas, completada, onToggle, racha, veces, meta, maximo, onSumar, onRestar }) {

    return (
        <li>
            {maximo === 1 ? (
                <input
                    type="checkbox"
                    checked={completada}
                    onChange={onToggle}
                />
            ) : (
                <>
                    <button onClick={onRestar} disabled={veces === 0}>-</button>
                    <span> {veces}/{meta} </span>
                    <button onClick={onSumar} disabled={veces >= maximo}>+</button>
                </>
            )}
            {nombre} {monedas > 0 && <span>+{monedas}</span>}  {completada ? "✅" : ""}
            {racha > 0 && <span> 🔥 {racha}</span>}
        </li>
    )
}

export default Tarea
import { useState } from "react"

function Tarea ({ nombre, monedas }) {
    const [completada, setCompletada] = useState(false)

    return (
        <li>
            <input
                type="checkbox"
                checked={completada}
                onChange={() => setCompletada(!completada)}
            />
            {nombre}, +{monedas}  {completada ? "✅" : ""}
        </li>
    )
}

export default Tarea
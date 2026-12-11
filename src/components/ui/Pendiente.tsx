import { partirPendientes } from '@/lib/utils'

/** Texto con datos pendientes entre corchetes: "[fecha a definir]" se muestra resaltado, como en el esquema. */
export function ConPendientes({ texto }: { texto: string }) {
  return (
    <>
      {partirPendientes(texto).map((p, i) =>
        p.pendiente ? (
          <span key={i} className="pendiente">
            {p.texto}
          </span>
        ) : (
          p.texto
        ),
      )}
    </>
  )
}

/** Un dato que falta: muestra el valor si lo hay, o "[a definir]". */
export function Dato({ valor, falta = 'a definir' }: { valor: string | null; falta?: string }) {
  return valor ? <>{valor}</> : <span className="pendiente">[{falta}]</span>
}

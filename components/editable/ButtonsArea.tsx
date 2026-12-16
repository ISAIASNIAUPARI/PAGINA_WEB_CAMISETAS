'use client'

import dynamic from 'next/dynamic'
import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'

import { usePreviewReadOnly, useSelectionOptional } from '@/components/admin/Selection'

import { useIsMobileView } from '@/components/admin/useIsMobileView'
import { newButtonId } from '@/lib/buttons'
import type { ButtonRef } from '@/lib/types'

const FreeButtonsCanvas = dynamic(() => import('@/components/admin/FreeButtonsCanvas'), { ssr: false })
const ButtonsEditor = dynamic(() => import('@/components/admin/ButtonsEditor'), { ssr: false })

/**
 * Zona de botones de una sección con posición libre estilo Wix.
 *
 * El canvas se porta (React portal) directo dentro de `sectionRef` — la
 * SECCIÓN completa (no el div interno donde se llama a este componente).
 * Así el canvas cubre el área completa real de la sección, no una caja
 * chica del tamaño del texto — `sectionRef` debe apuntar a un elemento con
 * `position: relative` (la propia <section>).
 *
 * canvasActive (edit, o ya hay coordenadas guardadas para la vista actual)
 * → FreeButtonsCanvas (arrastre libre). Si no, se usa `staticRender` — el
 * layout de siempre (fila con flexbox), sin canvas de por medio.
 */
export function ButtonsArea({
  sectionLabel,
  sectionRef,
  buttons,
  edit,
  onChange,
  buttonClassName,
  staticRender,
}: {
  sectionLabel: string
  sectionRef: React.RefObject<HTMLElement | null>
  buttons: ButtonRef[]
  edit?: boolean
  onChange?: (next: ButtonRef[]) => void
  buttonClassName: (index: number) => string
  staticRender: () => React.ReactNode
}) {
  const [editorOpen, setEditorOpen] = useState(false)
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null)
  const isMobile = useIsMobileView()
  const xKey = isMobile ? 'mobileX' : 'desktopX'
  const yKey = isMobile ? 'mobileY' : 'desktopY'
  // En el preview, la zona de botones se comporta como cualquier otro
  // elemento: un clic la SELECCIONA (no dispara nada), y ya seleccionada
  // vuelve a arrastrarse y saca sus controles en el sidebar.
  //
  // La Fase E la dejó en solo lectura sin darle esa entrada, así que los
  // botones se quedaron fijos y sin forma de abrir "Editar botones": ni
  // arrastre, ni panel, ni selección.
  const readOnly = usePreviewReadOnly()
  const selection = useSelectionOptional()
  const id = useId()
  const selected = selection?.selected?.id === id
  // Los botones se arrastran SIEMPRE que haya edición, sin pedir que se
  // seleccionen antes. Exigir un clic previo creaba un círculo vicioso: el
  // clic abre el sidebar, el sidebar encoge el preview, los botones se
  // desplazan y la siguiente pulsación caía al lado —sobre el fondo—, lo que
  // deseleccionaba y volvía a mover todo. Arrastrar es un gesto deliberado,
  // no una acción que se dispare por accidente, así que no rompe la regla de
  // que el preview no ejecute nada solo.
  const canDrag = !!edit

  // El editor vive dentro del sidebar: se porta a este hueco, que el sidebar
  // pinta mientras la zona está seleccionada. Al ser un portal sigue siendo
  // parte de este árbol, así que siempre ve los botones actuales.
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  useEffect(() => {
    setSlot(selected ? document.getElementById(`admin-buttons-slot-${id}`) : null)
  }, [selected, id])

  /** Destello verde sobre un botón recién creado, para ubicarlo al instante. */
  function flashButton(btnId: string) {
    window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>(`[data-btn-id="${btnId}"]`)
      if (!el) return
      el.scrollIntoView({ block: 'center', behavior: 'smooth' })
      el.classList.remove('admin-btn-flash')
      void el.offsetWidth
      el.classList.add('admin-btn-flash')
      window.setTimeout(() => el.classList.remove('admin-btn-flash'), 2400)
    }, 80)
  }

  function handleChange(next: ButtonRef[]) {
    const known = new Set(buttons.map((b) => b.id))
    const added = next.find((b) => !known.has(b.id))
    onChange?.(next)
    if (added) flashButton(added.id)
  }

  function addFirstButton() {
    if (readOnly && selection) selectArea()
    else setEditorOpen(true)
    handleChange([...buttons, { id: newButtonId(), text: 'Nuevo botón', href: '', hrefType: 'anchor' }])
  }

  function selectArea() {
    selection?.select(
      { id, kind: 'buttons', label: `Botones — ${sectionLabel}` },
      {
        renderControls: () => <div id={`admin-buttons-slot-${id}`} />,
      }
    )
  }
  const canvasActive = !!edit || buttons.some((b) => b[xKey] != null && b[yKey] != null)

  useEffect(() => {
    setMountNode(sectionRef.current)
  }, [sectionRef])

  if (!buttons.length && !edit) return null

  return (
    <>
      {canvasActive && mountNode
        ? createPortal(
            <FreeButtonsCanvas
              buttons={buttons}
              edit={canDrag}
              xKey={xKey}
              yKey={yKey}
              onChange={handleChange}
              buttonClassName={buttonClassName}
              onSelect={edit && readOnly ? selectArea : undefined}
              selected={selected}
            />,
            mountNode
          )
        : !canvasActive && staticRender()}

      {/* Sin botones todavía: el canvas queda vacío y no habría nada que
          seleccionar. Este marcador abre el editor para crear el primero. */}
      {edit && !buttons.length && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            addFirstButton()
          }}
          className="relative z-10 rounded-md border border-dashed border-admin-highlight/70 bg-admin-sidebar/70 px-4 py-2.5 text-xs font-medium tracking-wide text-white backdrop-blur-sm transition-colors hover:bg-admin-sidebar"
        >
          + Añadir botón
        </button>
      )}

      {canDrag && !readOnly && (
        <button
          type="button"
          onClick={() => setEditorOpen(true)}
          className="relative z-10 mt-2 block rounded bg-black/60 px-2 py-1 text-[11px] text-white hover:bg-black/75"
        >
          Editar botones
        </button>
      )}

      {slot &&
        createPortal(
          // Un portal propaga los eventos de React por SU árbol: sin este corte,
          // cada clic en el editor llegaba al onClick del preview y cerraba el
          // sidebar.
          <div onClick={(e) => e.stopPropagation()}>
            <ButtonsEditor embedded sectionLabel={sectionLabel} buttons={buttons} onChange={handleChange} onClose={() => selection?.clear()} />
          </div>,
          slot
        )}

      {editorOpen && !slot && (
        <ButtonsEditor
          sectionLabel={sectionLabel}
          buttons={buttons}
          onChange={handleChange}
          onClose={() => setEditorOpen(false)}
        />
      )}
    </>
  )
}

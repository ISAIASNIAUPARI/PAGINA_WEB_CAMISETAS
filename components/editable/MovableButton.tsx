'use client'

import React, { useEffect, useRef, useState } from 'react'

import { useEditOptional } from '@/components/admin/EditProvider'
import { useIsMobileView } from '@/components/admin/useIsMobileView'
import { SelectArea, SideButton } from '@/components/editable/SelectArea'
import { BUTTON_SIZE_MAX, BUTTON_SIZE_MIN, BUTTON_TEXT_MAX, BUTTON_TEXT_MIN, buttonScale, buttonTextScale, themeColorVar } from '@/lib/buttons'
import type { MovableButtonStyle, ThemeColorChoice } from '@/lib/types'

const SNAP_PX = 8
const GUIDE = '#00e676'

export type MovableRender = {
  /** Estilo para el propio <button> (color y variante). */
  buttonStyle?: React.CSSProperties
  /** Estilo para el <span> del texto: escala SOLO la letra; la caja no cambia. */
  textStyle?: React.CSSProperties
}

/**
 * Botón de ACCIÓN (añadir a la cesta, suscribirse, enviar por WhatsApp) que se
 * puede mover, agrandar y cambiar de letra/color desde el panel.
 *
 * A diferencia de ButtonsArea, el botón NO se saca de su sitio ni se convierte
 * en link: el mismo <button> de siempre (con su onClick o su submit) se
 * desplaza con `transform`. Por eso la acción sigue funcionando igual, se
 * mueva o no. La posición se guarda como desplazamiento en % de la sección,
 * aparte para escritorio y móvil.
 */
export function MovableButton({
  label,
  value,
  onChange,
  className,
  children,
}: {
  label: string
  value?: MovableButtonStyle
  onChange?: (v: MovableButtonStyle) => void
  className?: string
  children: (r: MovableRender) => React.ReactNode
}) {
  const v = value ?? {}
  const edit = !!useEditOptional() && !!onChange
  const isMobile = useIsMobileView()
  const xKey = isMobile ? 'mobileX' : 'desktopX'
  const yKey = isMobile ? 'mobileY' : 'desktopY'
  const ref = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  const dragged = useRef(false)
  const vLine = useRef<HTMLDivElement>(null)
  const hLine = useRef<HTMLDivElement>(null)

  // Medida de la sección: el % guardado se convierte a px con ella.
  useEffect(() => {
    const section = ref.current?.closest('section')
    if (!section) return
    const ro = new ResizeObserver(() => setBox({ w: section.clientWidth, h: section.clientHeight }))
    ro.observe(section)
    return () => ro.disconnect()
  }, [])

  const ox = drag ? drag.x : ((v[xKey] ?? 0) / 100) * box.w
  const oy = drag ? drag.y : ((v[yKey] ?? 0) / 100) * box.h
  const scale = buttonScale(v)
  const moved = ox !== 0 || oy !== 0 || scale !== 1

  const set = (patch: Partial<MovableButtonStyle>) => onChange?.({ ...v, ...patch })

  function onPointerDown(e: React.PointerEvent) {
    if (!edit || e.button !== 0) return
    const el = ref.current
    const section = el?.closest('section')
    if (!el || !section) return
    const start = { px: e.clientX, py: e.clientY, ox, oy }
    const sr = section.getBoundingClientRect()
    const br = el.getBoundingClientRect()
    // Centro del botón SIN el desplazamiento actual = su sitio original.
    const baseCx = br.left + br.width / 2 - ox
    const baseCy = br.top + br.height / 2 - oy
    dragged.current = false
    let last = { x: ox, y: oy }

    const move = (ev: PointerEvent) => {
      let x = start.ox + ev.clientX - start.px
      let y = start.oy + ev.clientY - start.py
      if (!dragged.current && Math.hypot(x - start.ox, y - start.oy) < 4) return
      dragged.current = true
      const cx = baseCx + x
      const cy = baseCy + y
      // Guías: centro de la sección y el sitio original del botón.
      const xs = [sr.left + sr.width / 2, baseCx]
      const ys = [sr.top + sr.height / 2, baseCy]
      const sx = xs.find((t) => Math.abs(t - cx) <= SNAP_PX)
      const sy = ys.find((t) => Math.abs(t - cy) <= SNAP_PX)
      if (sx != null) x += sx - cx
      if (sy != null) y += sy - cy
      if (vLine.current) {
        vLine.current.style.display = sx != null ? 'block' : 'none'
        if (sx != null) Object.assign(vLine.current.style, { left: `${sx}px`, top: `${sr.top}px`, height: `${sr.height}px` })
      }
      if (hLine.current) {
        hLine.current.style.display = sy != null ? 'block' : 'none'
        if (sy != null) Object.assign(hLine.current.style, { top: `${sy}px`, left: `${sr.left}px`, width: `${sr.width}px` })
      }
      last = { x, y }
      setDrag(last)
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      if (vLine.current) vLine.current.style.display = 'none'
      if (hLine.current) hLine.current.style.display = 'none'
      setDrag(null)
      if (dragged.current && sr.width && sr.height) {
        set({ [xKey]: (last.x / sr.width) * 100, [yKey]: (last.y / sr.height) * 100 })
      }
      window.setTimeout(() => (dragged.current = false), 150)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  const variant = v.variant ?? 'primary'
  const colorVar = themeColorVar(v.color)
  const buttonStyle: React.CSSProperties | undefined =
    variant === 'secondary'
      ? { background: 'transparent', border: `1px solid ${colorVar ?? 'currentColor'}`, color: colorVar ?? 'var(--color-fog)' }
      : colorVar
        ? { background: colorVar, color: '#fff' }
        : undefined
  const ts = buttonTextScale(v)
  const textStyle: React.CSSProperties | undefined = ts === 1 ? undefined : { display: 'inline-block', transform: `scale(${ts})` }

  const pct = (n: number) => `${Math.round(n * 100)}%`
  const controls = () => (
    <div onClick={(e) => e.stopPropagation()}>
      <p className="mb-3 text-[11px] leading-snug text-white/55">Arrastra el botón en la vista para moverlo. Su acción sigue igual.</p>
      <Range label="Tamaño" value={buttonScale(v)} min={BUTTON_SIZE_MIN} max={BUTTON_SIZE_MAX} onChange={(n) => set({ size: n })} fmt={pct} />
      <Range label="Letra" value={buttonTextScale(v)} min={BUTTON_TEXT_MIN} max={BUTTON_TEXT_MAX} onChange={(n) => set({ textSize: n })} fmt={pct} />
      <span className="admin-sidebar-sublabel">Estilo</span>
      <div className="mt-1.5 mb-3 flex gap-2">
        {(['primary', 'secondary'] as const).map((k) => (
          <button key={k} type="button" onClick={() => set({ variant: k })} className={`admin-sidebar-step flex-1 ${variant === k ? 'admin-sidebar-step-active' : ''}`} style={{ padding: '6px 8px', ...(variant === k ? { borderColor: 'var(--color-admin-accent)' } : null) }}>
            {k === 'primary' ? 'Primario' : 'Secundario'}
          </button>
        ))}
      </div>
      <span className="admin-sidebar-sublabel">Color</span>
      <div className="mt-1.5 mb-3 flex gap-2">
        {([undefined, 'primary', 'secondary', 'accent'] as (ThemeColorChoice | undefined)[]).map((c) => (
          <button
            key={c ?? 'none'}
            type="button"
            title={c ?? 'Original'}
            onClick={() => set({ color: c })}
            className="h-7 w-7 rounded-full border"
            style={{ background: c ? themeColorVar(c) : 'transparent', borderColor: v.color === c ? 'var(--color-admin-accent)' : 'rgba(255,255,255,.25)', borderWidth: v.color === c ? 2 : 1 }}
          >
            {!c && <span className="text-[10px] text-white/70">—</span>}
          </button>
        ))}
      </div>
      <SideButton onClick={() => set({ [xKey]: 0, [yKey]: 0 })}>Volver a su lugar ({isMobile ? 'móvil' : 'escritorio'})</SideButton>
    </div>
  )

  const inner = (
    <div
      ref={ref}
      onPointerDown={onPointerDown}
      onClickCapture={(e) => {
        if (dragged.current) {
          e.preventDefault()
          e.stopPropagation()
        }
      }}
      className={`${className ?? ''} ${edit ? 'cursor-grab touch-none active:cursor-grabbing' : ''}`}
      style={
        moved || drag
          ? { transform: `translate(${ox}px, ${oy}px) scale(${scale})`, position: 'relative', zIndex: drag ? 50 : 2, ...(edit ? { transition: 'none' } : null) }
          : undefined
      }
    >
      {children({ buttonStyle, textStyle })}
    </div>
  )

  if (!edit) return inner
  return (
    <>
      <SelectArea label={`Botón — ${label}`} controls={controls} className={className}>
        {inner}
      </SelectArea>
      <div ref={vLine} className="pointer-events-none fixed" style={{ display: 'none', width: 1, background: GUIDE, zIndex: 9999 }} />
      <div ref={hLine} className="pointer-events-none fixed" style={{ display: 'none', height: 1, background: GUIDE, zIndex: 9999 }} />
    </>
  )
}

function Range({ label, value, min, max, onChange, fmt }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void; fmt: (n: number) => string }) {
  return (
    <div className="mb-3">
      <div className="mb-1 flex items-center justify-between">
        <span className="admin-sidebar-sublabel">{label}</span>
        <button type="button" onClick={() => onChange(1)} title="Volver a 100 %" className="text-[11px] text-white/70 hover:text-white">
          {fmt(value)}
        </button>
      </div>
      <input type="range" min={min} max={max} step={0.05} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-admin-highlight" />
    </div>
  )
}

/** ¿El botón salió de su caja (movido o agrandado)? Para soltar el overflow-hidden del contenedor. */
export function hasMoved(v?: MovableButtonStyle): boolean {
  if (!v) return false
  return !!(v.desktopX || v.desktopY || v.mobileX || v.mobileY) || (v.size ?? 1) !== 1 || (v.textSize ?? 1) !== 1
}

import type React from 'react'
import type { ButtonRef, ThemeColorChoice } from '@/lib/types'

/** Construye el link real a partir de hrefType + href guardado. */
export function resolveButtonHref(button: Pick<ButtonRef, 'href' | 'hrefType'>): string {
  switch (button.hrefType) {
    case 'whatsapp': {
      const digits = button.href.replace(/\D/g, '')
      return digits ? `https://wa.me/${digits}` : '#'
    }
    case 'phone': {
      const digits = button.href.replace(/[^\d+]/g, '')
      return digits ? `tel:${digits}` : '#'
    }
    case 'anchor':
    case 'url':
    default:
      return button.href || '#'
  }
}

export function isSafeHref(href: string): boolean {
  return !/^\s*(javascript:|data:)/i.test(href)
}

export function newButtonId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `btn-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function themeColorVar(choice: ThemeColorChoice | undefined | null): string | undefined {
  if (!choice) return undefined
  return `var(--color-${choice})`
}

export const BUTTON_SIZE_MIN = 0.6
export const BUTTON_SIZE_MAX = 1.8

/** Escala guardada de un botón, acotada; 1 si no tiene. */
export function buttonScale(b: { size?: number }): number {
  const s = b.size ?? 1
  return Math.min(BUTTON_SIZE_MAX, Math.max(BUTTON_SIZE_MIN, s))
}

/** Estilo para botones en fila (sitio sin posiciones libres): `zoom` sí
 * ocupa espacio, así los botones agrandados no se montan entre sí. */
export function buttonSizeStyle(b: { size?: number }): React.CSSProperties | undefined {
  const s = buttonScale(b)
  return s === 1 ? undefined : { zoom: s }
}

export const BUTTON_TEXT_MIN = 0.7
export const BUTTON_TEXT_MAX = 1.8

/** Escala de la letra de un botón, acotada; 1 si no tiene. */
export function buttonTextScale(b: { textSize?: number }): number {
  const s = b.textSize ?? 1
  return Math.min(BUTTON_TEXT_MAX, Math.max(BUTTON_TEXT_MIN, s))
}

/** Estilo del texto interno del botón (span). Escala SOLO la letra con
 * transform: la caja del botón conserva su tamaño, y si la letra crece de más
 * se sale del cuadro (a propósito: para agrandar todo está «Tamaño»). */
export function buttonTextStyle(b: { textSize?: number }): React.CSSProperties | undefined {
  const s = buttonTextScale(b)
  return s === 1 ? undefined : { display: 'inline-block', transform: `scale(${s})` }
}

/** Color elegido en el panel, aplicado al BOTÓN entero (fondo y borde), no
 * solo al texto. Primario: relleno con letra blanca; secundario: borde y letra. */
export function buttonColorStyle(b: { color?: ThemeColorChoice }, index: number): React.CSSProperties | undefined {
  const v = themeColorVar(b.color)
  if (!v) return undefined
  return index === 0 ? { background: v, borderColor: v, color: '#fff' } : { borderColor: v, color: v }
}

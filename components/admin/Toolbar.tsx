'use client'

import dynamic from 'next/dynamic'
import { useState, type ReactNode } from 'react'

import { useEdit } from './EditProvider'

const LayoutPanel = dynamic(() => import('./LayoutPanel'), { ssr: false })
const ThemePanel = dynamic(() => import('./ThemePanel'), { ssr: false })
const SettingsPanel = dynamic(() => import('./SettingsPanel'), { ssr: false })

/* Íconos de línea (24x24, trazo 1.8). Reemplazan a los emojis. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}
const IconDesktop = () => <Icon><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></Icon>
const IconMobile = () => <Icon><rect x="7" y="2.5" width="10" height="19" rx="2" /><path d="M11 18h2" /></Icon>
const IconLayout = () => <Icon><path d="M4 6h16M4 12h16M4 18h10" /></Icon>
const IconTheme = () => <Icon><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.5-.9 1-1.8-.6-1-.1-2.2 1.1-2.2H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10z" /><circle cx="7.5" cy="11" r="1" /><circle cx="11" cy="7.5" r="1" /><circle cx="15.5" cy="8.5" r="1" /></Icon>
const IconSettings = () => <Icon><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></Icon>
const IconExternal = () => <Icon><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></Icon>
const IconSave = () => <Icon><path d="M5 4h11l3 3v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4z" /><path d="M8 4v5h7V4M8 20v-6h8v6" /></Icon>
const IconLogout = () => <Icon><path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10" /></Icon>

const toolBtn =
  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-admin-ink transition-colors hover:bg-admin-bg disabled:cursor-not-allowed disabled:opacity-40'
const divider = <span className="mx-1 hidden h-6 w-px bg-admin-line sm:block" aria-hidden="true" />

export function Toolbar() {
  const { save, saving, saved, error, dirty, viewMode, setViewMode } = useEdit()
  const [panel, setPanel] = useState<'layout' | 'theme' | 'settings' | null>(null)

  /* Estado del guardado en una sola pastilla. */
  let status: { text: string; cls: string }
  if (saving) status = { text: 'Guardando…', cls: 'bg-admin-bg text-admin-ink/70' }
  else if (error) status = { text: error, cls: 'bg-admin-danger/10 text-admin-danger' }
  else if (dirty) status = { text: 'Cambios sin guardar', cls: 'bg-admin-highlight/20 text-admin-ink' }
  else if (saved) status = { text: '✓ Guardado · se publica en ~1 min', cls: 'bg-admin-accent/10 text-admin-accent' }
  else status = { text: 'Sin cambios', cls: 'bg-admin-bg text-admin-ink/60' }

  return (
    <div className="sticky top-0 z-[999] flex flex-wrap items-center justify-between gap-3 border-b border-admin-line bg-white px-4 py-2.5 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="h-6 w-1 rounded-full bg-admin-highlight" aria-hidden="true" />
        <span className="text-sm font-semibold tracking-wide text-admin-ink">Webcraft</span>
        <span className="text-sm text-admin-ink/50">· LAMS STUDIO</span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {/* Vista */}
        <div className="flex rounded-lg bg-admin-bg p-0.5" role="group" aria-label="Vista">
          <button
            type="button"
            onClick={() => setViewMode('desktop')}
            title="Vista escritorio"
            aria-pressed={viewMode === 'desktop'}
            className={`rounded-md px-2.5 py-1.5 ${viewMode === 'desktop' ? 'bg-white text-admin-primary shadow-sm' : 'text-admin-ink/60 hover:text-admin-ink'}`}
          >
            <IconDesktop />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('mobile')}
            title="Vista móvil"
            aria-pressed={viewMode === 'mobile'}
            className={`rounded-md px-2.5 py-1.5 ${viewMode === 'mobile' ? 'bg-white text-admin-primary shadow-sm' : 'text-admin-ink/60 hover:text-admin-ink'}`}
          >
            <IconMobile />
          </button>
        </div>

        {divider}

        {/* Herramientas */}
        <button
          type="button"
          onClick={() => setPanel('layout')}
          disabled={viewMode === 'mobile'}
          title={viewMode === 'mobile' ? 'Organizar página solo está disponible en vista escritorio' : undefined}
          className={toolBtn}
        >
          <IconLayout /> Organizar página
        </button>
        <button type="button" onClick={() => setPanel('theme')} className={toolBtn}>
          <IconTheme /> Personalizar tema
        </button>
        <button type="button" onClick={() => setPanel('settings')} className={toolBtn}>
          <IconSettings /> Configuración
        </button>

        {divider}

        {/* Acciones */}
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.cls}`} role="status">
          {status.text}
        </span>
        <a href="/" target="_blank" className={toolBtn}>
          <IconExternal /> Ver web
        </a>
        <button
          type="button"
          onClick={save}
          disabled={saving || !dirty}
          className="inline-flex items-center gap-1.5 rounded-md bg-admin-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-admin-primary-dark disabled:cursor-not-allowed disabled:opacity-40"
        >
          <IconSave /> Guardar
        </button>
        <a href="/api/admin/logout" title="Salir" className={`${toolBtn} text-admin-ink/70`}>
          <IconLogout /> Salir
        </a>
      </div>

      {panel === 'layout' && <LayoutPanel onClose={() => setPanel(null)} />}
      {panel === 'theme' && <ThemePanel onClose={() => setPanel(null)} />}
      {panel === 'settings' && <SettingsPanel onClose={() => setPanel(null)} />}
    </div>
  )
}

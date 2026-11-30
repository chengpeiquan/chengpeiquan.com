import type React from 'react'

// Visual and keyboard order, from top to bottom. Empty slots collapse automatically.
export const floatingActions = [
  { id: 'copyLink', mobileOnly: true },
  { id: 'musicPlayer', mobileOnly: false },
  { id: 'toc', mobileOnly: true },
  { id: 'scrollToTop', mobileOnly: false },
] as const

export type FloatingActionId = (typeof floatingActions)[number]['id']

export const floatingActionButtonStyle = {
  position: 'static',
  width: 40,
  height: 40,
} satisfies React.CSSProperties

'use client'

import React, { createContext, useContext, useState } from 'react'
import { createPortal } from 'react-dom'
import { floatingActions, type FloatingActionId } from '@/config/style-config'
import { cn } from '@/utils'

const FloatingActionsContext = createContext<HTMLDivElement | null>(null)

interface FloatingActionsProviderProps extends React.PropsWithChildren {
  isMobile: boolean
}

export const FloatingActionsProvider: React.FC<
  FloatingActionsProviderProps
> = ({ children, isMobile }) => {
  const [container, setContainer] = useState<HTMLDivElement | null>(null)

  return (
    <FloatingActionsContext.Provider value={container}>
      {children}
      <div
        ref={setContainer}
        data-floating-actions
        className="pointer-events-none fixed z-10 flex flex-col gap-3"
        style={{ right: isMobile ? 20 : 12, bottom: isMobile ? 20 : 12 }}
      >
        {floatingActions.map(({ id, mobileOnly }) => (
          <div
            key={id}
            data-floating-action={id}
            className={cn(
              `
                pointer-events-auto relative size-10 shrink-0
                empty:hidden
              `,
              mobileOnly && 'xl:hidden',
            )}
          />
        ))}
      </div>
    </FloatingActionsContext.Provider>
  )
}

interface FloatingActionProps extends React.PropsWithChildren {
  id: FloatingActionId
}

// Portals retain the originating page's locale and component lifecycle.
export const FloatingAction: React.FC<FloatingActionProps> = ({
  id,
  children,
}) => {
  const container = useContext(FloatingActionsContext)
  const slot = container?.querySelector(`[data-floating-action="${id}"]`)
  return slot ? createPortal(children, slot) : null
}

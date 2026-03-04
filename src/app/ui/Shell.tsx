import type { ReactNode } from 'react'
import type { PanelItem } from '@/features/core/IModule.ts'

const styles = {
  shell: {
    display: 'flex',
    flexDirection: 'column' as const,
    width: '100%',
    height: '100%',
    background: '#1e1e1e',
    color: '#cccccc',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontSize: '13px',
  },
  middle: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
  },
  panel: {
    display: 'flex',
    flexDirection: 'column' as const,
    background: '#252526',
    borderColor: '#3e3e3e',
    overflow: 'auto',
  },
  panelHeader: {
    display: 'flex',
    alignItems: 'center',
    height: '28px',
    minHeight: '28px',
    padding: '0 10px',
    fontSize: '11px',
    fontWeight: 600,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
    opacity: 0.7,
    borderBottom: '1px solid #3e3e3e',
  },
  panelContent: {
    flex: 1,
    overflow: 'auto',
    padding: '4px',
  },
  sidePanel: {
    width: '240px',
    minWidth: '180px',
  },
  bottomPanel: {
    height: '200px',
    minHeight: '100px',
    borderTop: '1px solid #3e3e3e',
  },
}

interface ShellProps {
  panels?: PanelItem[]
  toolbar: ReactNode
  viewport: ReactNode
  statusBar: ReactNode
}

export function Shell({ panels = [], toolbar, viewport, statusBar }: ShellProps) {
  const leftPanels = panels.filter((p) => p.position === 'left')
  const rightPanels = panels.filter((p) => p.position === 'right')
  const bottomPanels = panels.filter((p) => p.position === 'bottom')

  return (
    <div style={styles.shell}>
      {toolbar}
      <div style={styles.middle}>
        {leftPanels.length > 0 && (
          <div style={{ ...styles.panel, ...styles.sidePanel, borderRight: '1px solid #3e3e3e' }}>
            {leftPanels.map((p) => (
              <PanelSection key={p.id} panel={p} />
            ))}
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          {viewport}
          {bottomPanels.length > 0 && (
            <div style={{ ...styles.panel, ...styles.bottomPanel }}>
              {bottomPanels.map((p) => (
                <PanelSection key={p.id} panel={p} />
              ))}
            </div>
          )}
        </div>
        {rightPanels.length > 0 && (
          <div style={{ ...styles.panel, ...styles.sidePanel, borderLeft: '1px solid #3e3e3e' }}>
            {rightPanels.map((p) => (
              <PanelSection key={p.id} panel={p} />
            ))}
          </div>
        )}
      </div>
      {statusBar}
    </div>
  )
}

function PanelSection({ panel }: { panel: PanelItem }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <div style={styles.panelHeader}>{panel.label}</div>
      <div style={styles.panelContent}>{panel.render()}</div>
    </div>
  )
}

import type { ReactNode } from 'react'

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
}

export function Shell({ children }: { children: ReactNode }) {
  return <div style={styles.shell}>{children}</div>
}

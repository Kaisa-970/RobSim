import type { ToolbarItem } from '@/features/core/IModule.ts'

const styles = {
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    height: '36px',
    minHeight: '36px',
    padding: '0 12px',
    background: '#2d2d2d',
    borderBottom: '1px solid #3e3e3e',
    gap: '4px',
  },
  title: {
    fontWeight: 600,
    fontSize: '13px',
    opacity: 0.7,
    marginRight: '12px',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    height: '26px',
    padding: '0 8px',
    border: 'none',
    borderRadius: '3px',
    background: 'transparent',
    color: '#cccccc',
    fontSize: '12px',
    cursor: 'pointer',
  },
}

export function Toolbar({ items = [] }: { items?: ToolbarItem[] }) {
  return (
    <div style={styles.toolbar}>
      <span style={styles.title}>RobSim Editor</span>
      {items.map((item) => (
        <button
          key={item.id}
          style={styles.button}
          onClick={item.onClick}
          title={item.label}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#3e3e3e' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

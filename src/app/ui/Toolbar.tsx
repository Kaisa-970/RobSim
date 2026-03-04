const styles = {
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    height: '36px',
    minHeight: '36px',
    padding: '0 12px',
    background: '#2d2d2d',
    borderBottom: '1px solid #3e3e3e',
    gap: '8px',
  },
  title: {
    fontWeight: 600,
    fontSize: '13px',
    opacity: 0.7,
  },
}

export function Toolbar() {
  return (
    <div style={styles.toolbar}>
      <span style={styles.title}>RobSim Editor</span>
    </div>
  )
}

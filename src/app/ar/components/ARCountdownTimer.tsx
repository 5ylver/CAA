export function ARCountdownTimer() {
  return (
    <div
      id="ar-countdown-timer"
      style={{
        position: 'fixed',
        top: '1rem',
        right: '1rem',
        zIndex: 9999,
        display: 'none',
        alignItems: 'center',
        gap: '0.4rem',
        background: 'rgba(0,0,0,0.55)',
        color: '#fff',
        padding: '0.45rem 0.9rem',
        borderRadius: '2rem',
        fontSize: '0.9rem',
        fontWeight: 600,
        fontFamily: 'monospace',
        backdropFilter: 'blur(6px)',
        border: '1px solid rgba(255,255,255,0.18)',
        pointerEvents: 'none',
      }}
    >
      ⏱️ 25s
    </div>
  )
}

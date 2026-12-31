export default function ServicesLoading() {
  return (
    <div
      role="status"
      aria-label="Loading services"
      style={{
        padding: '8vw 5vw',
        display: 'flex',
        gap: '8vw',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          width: '36%',
          height: '14vw',
          background: 'var(--bg-secondary)',
        }}
      />
      <div
        style={{
          width: '55%',
          aspectRatio: '1',
          background: 'var(--bg-secondary)',
          transform: 'rotate(5deg)',
        }}
      />
    </div>
  )
}

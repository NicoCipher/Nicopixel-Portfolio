export function PixelMark() {
  return (
    <span className="pixel-mark" aria-hidden="true">
      {Array.from({ length: 20 }, (_, i) => (
        <i
          key={i}
          style={{
            backgroundPosition:
              (i % 5) * 25 + '% ' + (Math.floor(i / 5) * 100) / 3 + '%',
            animationDelay: ((i * 7) % 20) * 19 + 'ms',
            transformOrigin:
              ((i % 5) - 2) * 180 + '% ' + (Math.floor(i / 5) - 1) * 180 + '%',
          }}
        />
      ))}
    </span>
  )
}

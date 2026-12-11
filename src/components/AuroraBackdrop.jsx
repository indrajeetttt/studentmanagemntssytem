import { useEffect, useRef } from 'react'

const particles = Array.from({ length: 10 }, (_, index) => index)
const waveLayers = ['blue', 'violet', 'cyan', 'pink']

export default function AuroraBackdrop({ variant = 'neon' }) {
  const backdrop = useRef(null)
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    let frame = 0
    let point = null
    const followPointer = event => {
      if (event.pointerType !== 'mouse' || !backdrop.current) return
      point = { x: event.clientX, y: event.clientY }
      if (frame) return
      frame = requestAnimationFrame(() => {
        backdrop.current?.style.setProperty('--pointer-x', `${point.x}px`)
        backdrop.current?.style.setProperty('--pointer-y', `${point.y}px`)
        frame = 0
      })
    }
    window.addEventListener('pointermove', followPointer, { passive: true })
    return () => {
      window.removeEventListener('pointermove', followPointer)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return <div ref={backdrop} className={`app-aurora ${variant !== 'default' ? `aurora-${variant}` : ''}`} aria-hidden="true">
    <div className="app-aurora-waves">{waveLayers.map(tone => <div className={`app-aurora-wave-layer wave-${tone}`} key={tone}><i/><i/></div>)}</div>
    <span className="app-aurora-orb app-orb-blue"/><span className="app-aurora-orb app-orb-violet"/>
    <span className="app-aurora-orb app-orb-cyan"/><span className="app-aurora-orb app-orb-pink"/>
    <div className="app-aurora-particles">{particles.map(index => <i key={index}/>)}</div>
  </div>
}

/** Entrada al hacer scroll. MotionConfig (reducedMotion="user") la desactiva para quien lo pide. */
export const aparece = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] as const },
}

export const conDemora = (delay: number) => ({ ...aparece, transition: { ...aparece.transition, delay } })

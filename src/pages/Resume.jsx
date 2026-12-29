import { useState } from 'react'
import { href } from '../router.js'

const STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3]
const FIT = STEPS.indexOf(1)

// Plain on purpose: browser-default links and buttons, with the real site behind them.
export default function Resume() {
  const [step, setStep] = useState(FIT)

  return (
    <>
      <h1>Ganesh Bhat - Resume</h1>
      <p className="resume-links">
        <a href="./Ganesh-Bhat-resume.pdf" download>Download PDF</a>
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Zoom out</button>
        <span aria-live="polite">{STEPS[step] * 100}%</span>
        <button type="button" disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>Zoom in</button>
        <a href={href('cube')}>Explore further</a>
      </p>
      <div className="resume-sheet">
        <a href={href('cube')} title="Explore further" style={{ '--zoom': STEPS[step] }}>
          <img
            src="./resume.svg"
            width="595"
            height="842"
            alt="Ganesh Bhat’s resume. Download the PDF for a readable copy, or follow this link to explore further."
          />
        </a>
      </div>
    </>
  )
}

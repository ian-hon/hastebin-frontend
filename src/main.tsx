import { createRoot } from 'react-dom/client'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <div className="flex w-full h-full flex-col items-center justify-center bg-neutral-900">
    <p className="text-neutral-100 text-xl font-mono">temporarily unavailable</p>
    {/* <p className="text-neutral-100 text-m font-mono">it has come to my attention that there are users submitting pastes containing sensitive information</p> */}
    <p className="text-neutral-100 text-m pt-12 font-mono">storing stolen sensitive data on hastebin?</p>
    <p className="text-neutral-100 text-m pt-4 font-mono">i know who you are.</p>
  </div>,
)

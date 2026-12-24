import { lazy, Suspense, useEffect } from 'react'
import { MotionConfig } from 'motion/react'
import { Header, Tour, useActiveChapter } from './components/Chrome'
import { EvidenceDrawer } from './components/Evidence'
import { Threshold } from './chapters/Threshold'
import { useApp } from './state/store'

const Constellation = lazy(() => import('./chapters/Constellation'))
const Gallery = lazy(() => import('./chapters/Gallery'))
const Timeline = lazy(() => import('./chapters/Timeline'))
const Workflow = lazy(() => import('./chapters/Workflow'))
const Research = lazy(() => import('./chapters/Research'))
const Balance = lazy(() => import('./chapters/Balance'))
const References = lazy(() => import('./chapters/References'))

/** Holds the space and the anchor while a chapter's code loads. */
const Hold = ({ id }: { id: string }) => <section id={id} className="min-h-screen" aria-busy="true" />

export function App() {
  const reduced = useApp((s) => s.reduced)
  const touring = useApp((s) => s.touring)
  useActiveChapter()
  useEffect(() => { document.documentElement.classList.toggle('reduced', reduced) }, [reduced])
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <Header />
      <main className={touring ? 'pb-48' : ''}>
        <Threshold />
        <Suspense fallback={<Hold id="constellation" />}><Constellation /></Suspense>
        <Suspense fallback={<Hold id="gallery" />}><Gallery /></Suspense>
        <Suspense fallback={<Hold id="timeline" />}><Timeline /></Suspense>
        <Suspense fallback={<Hold id="workflow" />}><Workflow /></Suspense>
        <Suspense fallback={<Hold id="research" />}><Research /></Suspense>
        <Suspense fallback={<Hold id="balance" />}><Balance /></Suspense>
        <Suspense fallback={<Hold id="references" />}><References /></Suspense>
      </main>
      <Tour />
      <EvidenceDrawer />
    </MotionConfig>
  )
}

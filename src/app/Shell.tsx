import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowLeft, BookOpen, ChartNoAxesColumn, Layers3, MessageSquareText, Pause, Play, Settings2 } from 'lucide-react'
import { Button } from '@/shared/ui/Control'
import { Paused } from '@/shared/ui/useSpeech'

const pageTitles: Record<string, string> = {
  '/': 'AAC communication and literacy',
  '/express': 'Express',
  '/learn': 'Learning Studio',
  '/learn/study': 'Word study',
  '/learn/story/animals': 'Story Studio',
  '/learn/story/transport': 'Story Studio',
  '/learn/letters': 'Letter & Sound Lab',
  '/learn/words': 'Word Builder',
  '/learn/grammar': 'Grammar Workshop',
  '/learn/check': 'Reading Lab',
  '/educator': 'Wordloom Insights',
  '/about': 'Research and accessibility',
  '/settings': 'Accessibility settings',
}

const link = 'shell-link inline-flex items-center gap-2 min-h-(--target-size) rounded-control px-3 font-semibold hover:bg-sage aria-[current=page]:bg-primary aria-[current=page]:text-surface'

export function AppShell() {
  const { pathname: rawPath } = useLocation()
  const pathname = rawPath.replace(/\/$/, '') || '/'
  const main = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)

  useEffect(() => {
    document.title = (pageTitles[pathname] ?? 'Home') + ' · Wordloom'
    if (previousPath.current !== pathname) {
      main.current?.focus()
      previousPath.current = pathname
    }
  }, [pathname])

  return (
    <div className={'mx-auto max-w-screen px-4 sm:px-8 ' +
      (pathname === '/express' ? 'grid min-h-dvh grid-rows-[auto_minmax(0,1fr)] lg:h-dvh lg:min-h-[40rem]' : '')}>
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2 sm:py-4">
        <Link to="/" className="wordmark">
          <span aria-hidden="true" className="brand-mark" />
          Wordloom
        </Link>
        <nav aria-label="Main" className="flex flex-wrap gap-1 max-sm:order-last max-sm:w-full max-sm:justify-between">
          <NavLink to="/express" className={link}><MessageSquareText size={17} aria-hidden />Express</NavLink>
          <NavLink to="/learn" className={link}><Layers3 size={17} aria-hidden />Learn</NavLink>
          <NavLink to="/educator" className={link}><ChartNoAxesColumn size={17} aria-hidden />Educator</NavLink>
        </nav>
        <div className="flex flex-wrap gap-1 text-muted">
          <NavLink to="/about" className={link + " font-normal"}><BookOpen size={17} aria-hidden />Research</NavLink>
          <NavLink to="/settings" className={link + " font-normal"}><Settings2 size={17} aria-hidden />Settings</NavLink>
        </div>
      </header>
      <main ref={main} tabIndex={-1} className={pathname === '/express' || pathname.startsWith('/learn')
        ? 'py-4 outline-none' : 'py-8 outline-none sm:py-12'}>
        <Outlet />
      </main>
    </div>
  )
}

export function LearnerShell() {
  const [paused, setPaused] = useState(false)
  const [builderPictures, setBuilderPictures] = useState(true)
  const { pathname: rawPath } = useLocation()
  const pathname = rawPath.replace(/\/$/, '') || '/'

  useEffect(() => {
    setPaused(false)
    setBuilderPictures(true)
  }, [pathname])

  if (pathname === '/express') return <Outlet />

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2 border-b border-line pb-2">
        {pathname !== '/learn' && <Link to="/learn" className={link}>
          <ArrowLeft size={18} aria-hidden />Back to Learn
        </Link>}
        <h1 className="mr-auto text-2xl font-semibold tracking-tight">{pageTitles[pathname]}</h1>
        <Button variant="secondary" onClick={() => setPaused(!paused)}>
          {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
          {paused ? 'Resume' : 'Pause / Break'}
        </Button>
      </div>
      <div hidden={paused}><Paused.Provider value={paused}>
        <Outlet context={{ pictures: builderPictures, setPictures: setBuilderPictures }} />
      </Paused.Provider></div>
      {paused && <p role="status">Taking a break</p>}
    </div>
  )
}

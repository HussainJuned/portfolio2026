import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { About } from '../components/About'
import { Experience } from '../components/Experience'
import { Contact } from '../components/Contact'
import { Hero } from '../components/Hero'
import { Projects } from '../components/Projects'
import { Skills } from '../components/Skills'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useContent } from '../content/contentContext'

export function HomePage() {
  const { hash, key } = useLocation()
  const { profile } = useContent().content
  useDocumentTitle(`${profile.name} – ${profile.role}`)

  // Router navigation doesn't scroll to #anchors on its own (e.g. from a project page).
  useEffect(() => {
    if (!hash) return
    document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, key])

  return (
    <>
      {/* The work first: it's what visitors come for, and it backs up the intro. */}
      <Hero />
      <Projects />
      <About />
      <Skills />
      <Experience />
      <Contact />
    </>
  )
}

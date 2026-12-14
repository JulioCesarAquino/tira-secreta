import { useEffect, useState } from 'react'
import BeachBackground from './components/BeachBackground'
import Footer from './components/Footer'
import Header from './components/Header'
import { useHashRoute } from './hooks/useHashRoute'
import { useSession } from './hooks/useSession'
import { authRedirect, supabase } from './lib/supabase'
import Dashboard from './pages/Dashboard'
import EventEditor from './pages/EventEditor'
import ChangePassword from './pages/ChangePassword'
import Login from './pages/Login'
import Reveal from './pages/Reveal'
import ServiceUnavailable from './pages/ServiceUnavailable'
import SetupNeeded from './pages/SetupNeeded'

export default function App() {
  const route = useHashRoute()
  const session = useSession()
  const [recovering, setRecovering] = useState(authRedirect.recovery)

  // A tela de "Criar nova senha" vale só até a pessoa sair dela: navegar para outra página
  // ou deslogar encerra o modo de recuperação. O Supabase troca o hash para '' ao consumir
  // o token do link, então hash vazio não conta como navegação.
  useEffect(() => {
    if (!recovering) return
    const onHash = () => { if (window.location.hash.replace('#', '')) setRecovering(false) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [recovering])
  useEffect(() => { if (session === null) setRecovering(false) }, [session])
  const isReveal = route.name === 'reveal' || route.name === 'short'

  let content
  if (route.name === 'reveal') content = <Reveal key={route.token} token={route.token} />
  else if (route.name === 'short') content = <Reveal key={route.code} shortCode={route.code} />
  else if (!supabase) content = <SetupNeeded />
  else if (session === undefined) content = <p className="mt-16 text-center text-slate-500">Carregando…</p>
  else if (session === 'unavailable') content = <ServiceUnavailable />
  else if (!session) content = <Login />
  else if (recovering) content = <ChangePassword email={session.user.email ?? ''} recovery onDone={() => setRecovering(false)} />
  else if (route.name === 'password') content = <ChangePassword email={session.user.email ?? ''} />
  else if (route.name === 'event') content = <EventEditor key={route.id ?? 'new'} id={route.id} />
  else content = <Dashboard />

  return (
    <div className="relative flex min-h-screen flex-col text-slate-800">
      <BeachBackground />
      <Header email={!isReveal && session && session !== 'unavailable' ? session.user.email : undefined} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-12">{content}</main>
      <Footer />
    </div>
  )
}

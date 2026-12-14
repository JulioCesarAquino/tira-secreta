import { useEffect, useState } from 'react'
import { isAuthRetryableFetchError, type Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

// Com o Supabase fora do ar, o getSession fica retentando a renovação do token e não responde.
const TIMEOUT_MS = 10_000

/** undefined = carregando, null = deslogado, 'unavailable' = banco fora do ar */
export type SessionState = Session | null | undefined | 'unavailable'

export function useSession(): SessionState {
  const [session, setSession] = useState<SessionState>(supabase ? undefined : null)
  useEffect(() => {
    if (!supabase) return
    let settled = false
    const settle = (s: SessionState) => {
      settled = true
      clearTimeout(timer)
      setSession(s)
    }
    const timer = setTimeout(() => { if (!settled) setSession('unavailable') }, TIMEOUT_MS)

    supabase.auth.getSession()
      .then(({ data, error }) => settle(error && isAuthRetryableFetchError(error) ? 'unavailable' : data.session))
      .catch(() => settle('unavailable'))
    // A sessão inicial vem do getSession; o INITIAL_SESSION chegaria null com o banco fora e mandaria para o login.
    const { data } = supabase.auth.onAuthStateChange((event, s) => { if (event !== 'INITIAL_SESSION') settle(s) })
    return () => {
      clearTimeout(timer)
      data.subscription.unsubscribe()
    }
  }, [])
  return session
}

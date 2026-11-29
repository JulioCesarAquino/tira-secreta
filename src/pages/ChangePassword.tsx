import { useState } from 'react'
import { requireSupabase } from '../lib/supabase'

const messages: Record<string, string> = {
  'Invalid login credentials': 'A senha atual está incorreta.',
  'New password should be different from the old password.': 'A nova senha precisa ser diferente da atual.',
}

type Props = {
  email: string
  /** Veio do link de "esqueci minha senha": não pede a senha atual. */
  recovery?: boolean
  onDone?: () => void
}

export default function ChangePassword({ email, recovery = false, onDone }: Props) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (next !== confirm) return setError('A confirmação não bate com a nova senha.')
    if (!recovery && next === current) return setError('A nova senha precisa ser diferente da atual.')
    setBusy(true)
    const auth = requireSupabase().auth
    // Fora da recuperação, confere a senha atual antes de trocar, para que um navegador
    // esquecido logado não baste.
    const check = recovery ? { error: null } : await auth.signInWithPassword({ email, password: current })
    const { error } = check.error ? check : await auth.updateUser({ password: next })
    setBusy(false)
    if (error) return setError(messages[error.message] ?? error.message)
    setDone(true)
    setCurrent('')
    setNext('')
    setConfirm('')
  }

  return (
    <form onSubmit={submit} className="card mx-auto mt-4 max-w-md space-y-4">
      <h1 className="font-display text-2xl font-extrabold text-ocean-700">{recovery ? 'Criar nova senha' : 'Trocar senha'}</h1>
      {recovery && <p className="text-sm text-slate-600">Escolha uma nova senha para <strong>{email}</strong>.</p>}
      {!recovery && <div>
        <label className="label" htmlFor="current">Senha atual</label>
        <input id="current" type="password" required autoComplete="current-password" className="input" value={current} onChange={(e) => setCurrent(e.target.value)} />
      </div>}
      <div>
        <label className="label" htmlFor="next">Nova senha</label>
        <input id="next" type="password" required minLength={6} autoComplete="new-password" className="input" value={next} onChange={(e) => setNext(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="confirm">Confirme a nova senha</label>
        <input id="confirm" type="password" required minLength={6} autoComplete="new-password" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </div>
      {error && <p className="rounded-lg bg-coral-500/10 px-3 py-2 text-sm text-coral-500" role="alert">{error}</p>}
      {done && <p className="rounded-lg bg-ocean-500/10 px-3 py-2 text-sm text-ocean-700" role="status">Senha alterada! Use a nova senha no próximo login.</p>}
      {recovery && done ? (
        <button type="button" className="btn-sun w-full py-3" onClick={() => { window.location.hash = '#/'; onDone?.() }}>Ir para meus eventos</button>
      ) : (
        <div className="flex gap-3">
          {!recovery && <a href="#/" className="btn-ghost flex-1 py-3 text-center">Voltar</a>}
          <button type="submit" disabled={busy} className="btn-sun flex-1 py-3">{busy ? 'Aguarde…' : 'Salvar nova senha'}</button>
        </div>
      )}
    </form>
  )
}

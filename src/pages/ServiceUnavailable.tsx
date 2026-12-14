export default function ServiceUnavailable() {
  return (
    <div className="card mx-auto mt-8 max-w-lg space-y-3 text-center">
      <p className="text-5xl">🌊</p>
      <h1 className="font-display text-2xl font-extrabold text-ocean-700">Não foi possível conectar</h1>
      <p className="text-slate-600">
        O serviço está fora do ar no momento. Tente de novo em alguns minutos.
      </p>
      <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
        Tentar de novo
      </button>
    </div>
  )
}

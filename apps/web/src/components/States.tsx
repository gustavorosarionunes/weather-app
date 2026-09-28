export function LoadingSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Carregando previsão">
      <div className="h-56 animate-pulse rounded-2xl bg-white/15" />
      <div className="h-72 animate-pulse rounded-2xl bg-white/15" />
      <div className="h-80 animate-pulse rounded-2xl bg-white/15" />
    </div>
  );
}

export function ErrorMessage({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-2xl bg-white/15 p-6 text-center text-white backdrop-blur">
      <p className="text-lg font-medium">Ops, algo deu errado</p>
      <p className="mt-1 text-white/80">{message}</p>
      <button
        onClick={onRetry}
        className="mt-4 rounded-xl bg-white px-4 py-2 font-medium text-slate-900 hover:bg-white/90"
      >
        Tentar de novo
      </button>
    </div>
  );
}

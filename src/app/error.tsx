"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="grid min-h-[60vh] place-items-center px-4 text-center">
      <div>
        <p className="text-sm font-bold text-emerald-700">Something went wrong</p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-950">We could not load this page</h1>
        <button type="button" onClick={reset} className="button-primary mt-6">Try again</button>
      </div>
    </div>
  );
}

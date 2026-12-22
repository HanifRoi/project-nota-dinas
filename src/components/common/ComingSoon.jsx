import { Construction } from 'lucide-react'

export function ComingSoon({ title, description }) {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center rounded-3xl bg-white px-6 py-16 text-center shadow-[0px_1px_3px_0px_rgba(0,0,0,0.06)]">
      <div className="flex size-14 items-center justify-center rounded-full bg-amber-400/10 text-amber-500">
        <Construction className="size-6" aria-hidden="true" />
      </div>
      <h1 className="mt-4 text-2xl font-semibold text-gray-950">{title}</h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-zinc-700">{description}</p>
    </section>
  )
}

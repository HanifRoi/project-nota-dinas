export function FormCard({ title, note, children }) {
  return (
    <section className="rounded-3xl bg-white p-5">
      <h2 className="text-base leading-6 font-semibold text-gray-950">{title}</h2>
      {note && <p className="mt-1 text-xs leading-5 text-zinc-500">{note}</p>}
      <div className="mt-4 flex flex-col gap-3">{children}</div>
    </section>
  )
}

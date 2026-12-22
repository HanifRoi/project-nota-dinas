export function StatCard({ icon: Icon, iconClassName, value, label }) {
  return (
    <article className="flex min-h-32 items-center gap-6 rounded-3xl bg-white px-8 py-6">
      <div
        className={`flex size-14 shrink-0 items-center justify-center rounded-full p-3 ${iconClassName}`}
      >
        <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-lg leading-7 font-semibold break-words text-gray-950">{value}</p>
        <p className="text-sm leading-5 font-normal text-gray-950">{label}</p>
      </div>
    </article>
  )
}

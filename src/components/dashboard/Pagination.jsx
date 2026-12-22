import { ChevronLeft, ChevronRight } from 'lucide-react'

export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages < 1) return null

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <nav
      aria-label="Navigasi halaman dokumen"
      className="mt-4 flex items-center justify-center gap-2"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Halaman sebelumnya"
        className="flex size-8 items-center justify-center rounded-full text-sky-950 transition-colors hover:bg-sky-950/10 disabled:pointer-events-none disabled:opacity-30"
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>

      {pages.map((number) => (
        <button
          key={number}
          type="button"
          onClick={() => onPageChange(number)}
          aria-label={`Halaman ${number}`}
          aria-current={number === page ? 'page' : undefined}
          className={[
            'flex size-8 items-center justify-center rounded-full text-sm leading-5 font-medium transition-colors',
            number === page
              ? 'bg-sky-950 text-white'
              : 'text-sky-950 hover:bg-sky-950/10',
          ].join(' ')}
        >
          {number}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Halaman berikutnya"
        className="flex size-8 items-center justify-center rounded-full text-sky-950 transition-colors hover:bg-sky-950/10 disabled:pointer-events-none disabled:opacity-30"
      >
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
    </nav>
  )
}

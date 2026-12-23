import { useEffect } from 'react'
import { AlertTriangle, Check, X } from 'lucide-react'

const VARIANTS = {
  success: {
    icon: Check,
    iconClass: 'bg-emerald-100 text-emerald-600',
    titleClass: 'text-gray-950',
    confirmClass: 'bg-blue-600 hover:bg-blue-700',
  },
  warning: {
    icon: AlertTriangle,
    iconClass: 'bg-amber-100 text-amber-600',
    titleClass: 'text-gray-950',
    confirmClass: 'bg-blue-600 hover:bg-blue-700',
  },
  error: {
    icon: X,
    iconClass: 'bg-red-100 text-red-600',
    titleClass: 'text-gray-950',
    confirmClass: 'bg-blue-600 hover:bg-blue-700',
  },
}

export function ActionFeedbackModal({
  feedback,
  onClose,
}) {
  useEffect(() => {
    if (!feedback) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [feedback, onClose])

  if (!feedback) return null

  const variant = VARIANTS[feedback.type] ?? VARIANTS.error
  const Icon = variant.icon

  const handleConfirm = () => {
    onClose()
    feedback.onConfirm?.()
  }

  const handleContinue = () => {
    onClose()
    feedback.onContinue?.()
  }

  return (
    <div
      className="no-print fixed inset-0 z-[60] flex items-center justify-center bg-gray-950/45 p-4 backdrop-blur-[2px]"
      role="presentation"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="action-feedback-title"
        aria-describedby="action-feedback-description"
        className="w-full max-w-md rounded-3xl bg-white px-6 py-7 text-center shadow-2xl sm:px-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={`mx-auto flex size-14 items-center justify-center rounded-full ${variant.iconClass}`}>
          <Icon className="size-7" strokeWidth={2.5} aria-hidden="true" />
        </div>
        <h2
          id="action-feedback-title"
          className={`mt-4 text-xl font-semibold ${variant.titleClass}`}
        >
          {feedback.title}
        </h2>
        <p id="action-feedback-description" className="mt-2 text-sm leading-6 text-zinc-600">
          {feedback.description}
        </p>

        {feedback.details?.length > 0 && (
          <ul className="mt-4 max-h-44 overflow-y-auto rounded-xl bg-amber-50 px-4 py-3 text-left text-sm text-amber-900">
            {feedback.details.map((detail) => (
              <li key={detail} className="py-0.5">
                • {detail}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex flex-col gap-2">
          {feedback.confirmLabel && (
            <button
              type="button"
              onClick={handleConfirm}
              className={`w-full rounded-full px-5 py-3 text-sm font-semibold text-white transition-colors ${variant.confirmClass}`}
            >
              {feedback.confirmLabel}
            </button>
          )}
          {feedback.cancelLabel && (
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-full bg-blue-50 px-5 py-3 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
            >
              {feedback.cancelLabel}
            </button>
          )}
          {feedback.continueLabel && (
            <button
              type="button"
              onClick={handleContinue}
              className="w-full rounded-full border border-amber-300 bg-amber-50 px-5 py-3 text-sm font-semibold text-amber-900 transition-colors hover:bg-amber-100"
            >
              {feedback.continueLabel}
            </button>
          )}
        </div>
      </section>
    </div>
  )
}

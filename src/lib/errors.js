export function getErrorMessage(error) {
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error

  if (error && typeof error === 'object') {
    const message = ['message', 'details', 'hint']
      .map((key) => error[key])
      .filter((value) => typeof value === 'string' && value.trim())
      .join(' ')
    if (message) return message
    return 'Terjadi kesalahan yang tidak diketahui.'
  }

  return String(error)
}

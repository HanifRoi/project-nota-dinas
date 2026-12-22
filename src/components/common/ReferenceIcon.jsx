const ICON_PATHS = {
  dashboard: '/assets/icons/dashboard.svg',
  create: '/assets/icons/create.svg',
  draft: '/assets/icons/draft.svg',
  history: '/assets/icons/history.svg',
  darkMode: '/assets/icons/dark-mode.svg',
  print: '/assets/icons/print.svg',
  download: '/assets/icons/download.svg',
}

export function ReferenceIcon({ name, className = 'size-5' }) {
  return (
    <span
      className={`${className} shrink-0 bg-current`}
      style={{
        maskImage: `url("${ICON_PATHS[name]}")`,
        maskPosition: 'center',
        maskRepeat: 'no-repeat',
        maskSize: 'contain',
        WebkitMaskImage: `url("${ICON_PATHS[name]}")`,
        WebkitMaskPosition: 'center',
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskSize: 'contain',
      }}
      aria-hidden="true"
    />
  )
}

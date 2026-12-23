import { useCallback, useEffect, useState } from 'react'
import { useAuth } from './useAuth.js'
import { DOCUMENTS_CHANGED_EVENT, listDocuments } from '../lib/documents.js'

export function useDocuments() {
  const { user } = useAuth()
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(() => {
    if (!user) return
    setError(null)
    listDocuments()
      .then(setDocuments)
      .catch((loadError) => {
        setError(loadError instanceof Error ? loadError.message : String(loadError))
      })
  }, [user])

  useEffect(() => {
    if (!user) return undefined

    let active = true
    listDocuments()
      .then((result) => {
        if (active) setDocuments(result)
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : String(loadError))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    window.addEventListener(DOCUMENTS_CHANGED_EVENT, refresh)
    return () => {
      active = false
      window.removeEventListener(DOCUMENTS_CHANGED_EVENT, refresh)
    }
  }, [refresh, user])

  return { documents, loading, error, refresh }
}

import { useCallback, useEffect, useState } from 'react'
import { useAuth } from './useAuth.js'
import {
  DOCUMENTS_CHANGED_EVENT,
  listDocumentCancellations,
  listDocuments,
} from '../lib/documents.js'

export function useDocuments() {
  const { user } = useAuth()
  const [documents, setDocuments] = useState([])
  const [cancellations, setCancellations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(() => {
    if (!user) return
    setError(null)
    return Promise.all([listDocuments(), listDocumentCancellations()])
      .then(([nextDocuments, nextCancellations]) => {
        setDocuments(nextDocuments)
        setCancellations(nextCancellations)
      })
      .catch((loadError) => {
        setError(loadError instanceof Error ? loadError.message : String(loadError))
      })
  }, [user])

  useEffect(() => {
    if (!user) return undefined

    let active = true
    Promise.all([listDocuments(), listDocumentCancellations()])
      .then(([nextDocuments, nextCancellations]) => {
        if (active) {
          setDocuments(nextDocuments)
          setCancellations(nextCancellations)
        }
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

  return { documents, cancellations, loading, error, refresh }
}

import { useEffect, useState } from 'react'
import { DOCUMENTS_CHANGED_EVENT, loadDocuments } from '../lib/documents.js'

export function useDocuments() {
  const [documents, setDocuments] = useState(loadDocuments)

  useEffect(() => {
    const refresh = () => setDocuments(loadDocuments())
    window.addEventListener(DOCUMENTS_CHANGED_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(DOCUMENTS_CHANGED_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  return documents
}

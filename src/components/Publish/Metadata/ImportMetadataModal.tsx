import { ReactElement, useState } from 'react'
import Modal from '@shared/atoms/Modal'
import Button from '@shared/atoms/Button'
import Loader from '@shared/atoms/Loader'
import axios from 'axios'
import { useMarketMetadata } from '@context/MarketMetadata'
import styles from './ImportMetadataModal.module.css'

interface ImporterResponse {
  metadata?: {
    name?: string
    description?: string
    type?: string
    agriMetadata?: {
      agrovocConcepts?: string[]
      boundingBox?: { label?: string; wkt?: string }
      temporalCoverage?: { startDate?: string; endDate?: string }
    }
  }
  services?: {
    access?: string
    files?: Array<{ url: string; format?: string; name?: string }>
  }
  source?: string
}

export default function ImportMetadataModal({
  isOpen,
  onToggleModal,
  onApply
}: {
  isOpen: boolean
  onToggleModal: () => void
  onApply: (data: ImporterResponse) => void
}): ReactElement {
  const { appConfig } = useMarketMetadata()
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>(null)
  const [response, setResponse] = useState<ImporterResponse>(null)

  async function handleImport() {
    setError(null)
    setResponse(null)
    setLoading(true)

    try {
      const result = await axios.post(
        '/api/metadata-import',
        { url: url.trim() },
        { headers: { 'Content-Type': 'application/json' } }
      )
      setResponse(result.data)
    } catch (err) {
      const message =
        axios.isAxiosError(err) && err.response?.data?.error
          ? err.response.data.error
          : err.message || 'Failed to fetch metadata'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  function handleClose() {
    setUrl('')
    setError(null)
    setResponse(null)
    setLoading(false)
    onToggleModal()
  }

  function handleApply() {
    const footnote = `\n\nImported to the catalog from: ${url}`
    const enriched: ImporterResponse = {
      ...response,
      metadata: {
        ...response.metadata,
        description: (response.metadata?.description ?? '') + footnote
      }
    }
    onApply(enriched)
    handleClose()
  }

  return (
    <Modal
      title="Import Metadata"
      onToggleModal={handleClose}
      isOpen={isOpen}
      className={styles.modal}
    >
      <p className={styles.help}>
        Currently supported sources are CKAN, GeoNetwork and STAC catalogs.
      </p>

      <div className={styles.inputGroup}>
        <input
          type="url"
          className={styles.urlInput}
          placeholder="https://example.com/dataset/..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={loading}
        />
        <Button
          size="small"
          style="primary"
          onClick={handleImport}
          disabled={loading || !url.trim()}
        >
          {loading ? <Loader /> : 'Import'}
        </Button>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {response && (
        <>
          <div className={styles.responseContainer}>
            <h4 className={styles.responseTitle}>Response</h4>
            <pre className={styles.response}>
              {JSON.stringify(response, null, 2)}
            </pre>
          </div>
          <div className={styles.applyRow}>
            <Button size="small" style="primary" onClick={handleApply}>
              Apply to Form
            </Button>
          </div>
        </>
      )}

      <p className={styles.serverUrl}>
        Importer server: {appConfig.metadataImporterUri}
      </p>
    </Modal>
  )
}

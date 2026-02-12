import { ReactElement, useCallback, useEffect, useState } from 'react'
import { useField } from 'formik'
import { InputProps } from '@shared/FormInput'
import styles from './index.module.css'
import dynamic from 'next/dynamic'

const MapWithDraw = dynamic(() => import('./MapWithDraw'), {
  ssr: false,
  loading: () => <div className={styles.loading}>Loading map...</div>
})

interface BoundingBoxValue {
  wkt: string
  label?: string
}

export default function BoundingBoxMap({ ...props }: InputProps): ReactElement {
  const { name } = props
  const [field, , helpers] = useField<BoundingBoxValue | undefined>(name)
  const [bounds, setBounds] = useState<L.LatLngBounds | null>(null)

  const handleBoundsChange = useCallback(
    (newBounds: L.LatLngBounds | null, label?: string) => {
      if (newBounds) {
        const sw = newBounds.getSouthWest()
        const ne = newBounds.getNorthEast()
        const wkt = `POLYGON((${sw.lng} ${sw.lat},${ne.lng} ${sw.lat},${ne.lng} ${ne.lat},${sw.lng} ${ne.lat},${sw.lng} ${sw.lat}))`
        helpers.setValue({
          wkt,
          label: label ?? field.value?.label ?? ''
        })
      } else {
        helpers.setValue({ wkt: '', label: field.value?.label || '' })
      }
    },
    [helpers, field.value?.label]
  )

  const handleClear = useCallback(() => {
    setBounds(null)
    helpers.setValue({ wkt: '', label: field.value?.label || '' })
  }, [helpers, field.value?.label])

  useEffect(() => {
    if (field.value?.wkt && !bounds) {
      const { wkt } = field.value
      const match = wkt.match(
        /POLYGON\(\(([^,]+) ([^,]+),([^,]+) ([^,]+),([^,]+) ([^,]+),([^,]+) ([^,]+),([^,]+) ([^)]+)\)\)/
      )
      if (match) {
        const swLng = parseFloat(match[1])
        const swLat = parseFloat(match[2])
        const neLng = parseFloat(match[5])
        const neLat = parseFloat(match[6])
        if (typeof window !== 'undefined') {
          import('leaflet').then((L) => {
            setBounds(L.latLngBounds([swLat, swLng], [neLat, neLng]))
          })
        }
      }
    }
  }, [field.value?.wkt, bounds])

  return (
    <div className={styles.container}>
      <MapWithDraw
        bounds={bounds}
        onBoundsChange={handleBoundsChange}
        onClear={handleClear}
      />
      {field.value?.wkt && (
        <div className={styles.wktDisplay}>
          <span className={styles.wktLabel}>WKT:</span>
          <code className={styles.wktValue}>{field.value.wkt}</code>
        </div>
      )}
    </div>
  )
}

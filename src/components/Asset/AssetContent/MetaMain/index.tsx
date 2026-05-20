import { ReactElement } from 'react'
import styles from './index.module.css'
import MetaAsset from './MetaAsset'
import MetaInfo from './MetaInfo'
import Nft from '../Nft'
import Badge from '@shared/atoms/Badge'
import VerifiedBadge from '@components/@shared/VerifiedBadge'
import { useAsset } from '@context/Asset'

export default function MetaMain({
  asset,
  nftPublisher
}: {
  asset: AssetExtended
  nftPublisher: string
}): ReactElement {
  const {
    isServiceCredentialVerified,
    serviceCredentialIdMatch,
    isIdMatchVerifiable,
    serviceCredentialVersion,
    isVerifyingServiceCredential,
    verifiedServiceProviderName
  } = useAsset()

  const { additionalInformation } = asset.metadata
  const hasDcatRoot = Boolean(additionalInformation?.['@context'])
  const hasDcatNested = Boolean(
    additionalInformation?.agriMetadata?.['@context']
  )

  return (
    <aside className={styles.meta}>
      <header className={styles.asset}>
        <Nft />
        <MetaAsset asset={asset} />
      </header>
      <div className={styles.publisherInfo}>
        <MetaInfo
          asset={asset}
          nftPublisher={nftPublisher}
          verifiedServiceProviderName={
            isServiceCredentialVerified && verifiedServiceProviderName
          }
        />
        <div className={styles.badgeContainer}>
          {hasDcatRoot && <Badge label="DCAT" className={styles.dcatBadge} />}
          {hasDcatNested && (
            <Badge label="DCAT" className={styles.dcatBadgeOrange} />
          )}
          {(isVerifyingServiceCredential || isServiceCredentialVerified) && (
            <VerifiedBadge
              isLoading={isVerifyingServiceCredential}
              isValid={isServiceCredentialVerified}
              idMatch={serviceCredentialIdMatch}
              isIdMatchVerifiable={isIdMatchVerifiable}
              apiVersion={serviceCredentialVersion}
              timestamp={isServiceCredentialVerified}
            />
          )}
        </div>
      </div>
    </aside>
  )
}

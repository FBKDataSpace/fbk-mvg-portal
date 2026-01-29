import { ReactElement } from 'react'
import styles from './Footer.module.css'
import Markdown from '@shared/Markdown'
import Links from './Links'
import { useMarketMetadata } from '@context/MarketMetadata'
import DeltaDaoLogo from '@images/deltaDAO_Logo_small_RGB_white.svg'
import Image from 'next/image'
import Container from '@components/@shared/atoms/Container'
import FBKlogo from '@images/FBK_Logo_Vertical_white.png'
import TEFlogo from '@images/agrifoodtef_white_logo.png'
import EUFlag from '@images/EU.png'

export default function Footer(): ReactElement {
  const { siteContent } = useMarketMetadata()
  const { siteTitle, footer } = siteContent
  const { copyright, subtitle } = footer

  return (
    <footer className={styles.footer}>
      <Container className={styles.container}>
        <div>
          <div className={styles.container}>
            <div className={styles.main}>
              <a
                href="https://www.fbk.eu/en/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <p style={{ alignItems: 'left' }}>
                  <Image
                    src={FBKlogo}
                    style={{ height: '90px', width: '120px' }}
                    alt={
                      'FBK è certificata in conformità agli standard UNI EN ISO 9001:2015 (Certificato n. 28257/12/S) e ISO/IEC 27001:2022 (Certificato n. 59/24).'
                    }
                  />
                </p>
              </a>
            </div>
            <div className={styles.main}>
              <a
                href="https://agrifoodtef.eu/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <p style={{ alignItems: 'left' }}>
                  <Image
                    src={TEFlogo}
                    style={{ height: '80px', width: '180px' }}
                    alt={'TEF'}
                  />
                </p>
              </a>
            </div>
          </div>

          <div className={styles.container}>
            <Image
              src={EUFlag}
              style={{ height: '50px', width: '75px' }}
              alt={'EU'}
            />
            <p style={{ alignItems: 'left' }}>
              This project has received co-funding from the European
              Union&apos;s
              <br />
              Digital Europe Programme under grant agreement Nº 101100622.
            </p>
          </div>

          <div className={styles.siteTitle}>
            ©AgrifoodTEF. All rights reserved -
            <a
              style={{ fontWeight: 'bold', color: 'white' }}
              target={'_blank'}
              href="https://www.agrifoodtef.eu/privacy-policy"
              rel="noreferrer"
            >
              Privacy policy
            </a>
          </div>
        </div>
        <Links />
      </Container>
      <div className={styles.copyright}>
        <Markdown text={copyright} />
      </div>
    </footer>
  )
}

import type { NextApiRequest, NextApiResponse } from 'next'
import axios from 'axios'
import {
  metadataCacheUri,
  chainIds as defaultChainIds
} from '../../../../app.config'
import {
  CHAIN_TO_INDEX_MAP,
  DEFAULT_INDEX
} from '../../../@utils/aquarius/_constants'

const DCAT_CONTEXT = {
  dcat: 'http://www.w3.org/ns/dcat#',
  dct: 'http://purl.org/dc/terms/',
  rdfs: 'http://www.w3.org/2000/01/rdf-schema#',
  skos: 'http://www.w3.org/2004/02/skos/core#',
  geo: 'http://www.opengis.net/ont/geosparql#',
  xsd: 'http://www.w3.org/2001/XMLSchema#',
  foaf: 'http://xmlns.com/foaf/0.1/',
  owl: 'http://www.w3.org/2002/07/owl#'
}

function getIndexForChainIds(chainIds: number[]): string[] {
  return chainIds.map((id) => CHAIN_TO_INDEX_MAP[id] || DEFAULT_INDEX)
}

function buildQuery(chainIds: number[]) {
  return {
    from: 0,
    size: 1000,
    query: {
      bool: {
        filter: [
          {
            bool: {
              should: [
                {
                  exists: {
                    field: 'metadata.additionalInformation.agriMetadata'
                  }
                },
                {
                  exists: {
                    field: 'metadata.additionalInformation.@context'
                  }
                }
              ],
              minimum_should_match: 1
            }
          },
          { terms: { chainId: chainIds } },
          { terms: { _index: getIndexForChainIds(chainIds) } },
          { term: { 'purgatory.state': false } },
          { bool: { must_not: [{ term: { 'nft.state': 5 } }] } }
        ]
      }
    }
  }
}

const SERVICE_TYPE_FORMAT: Record<string, string> = {
  access: 'https://www.w3.org/ns/dcat#DataService',
  compute: 'https://w3id.org/gaia-x/dcat#ComputeService'
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function assetToDataset(asset: any): Record<string, unknown> {
  const { id, metadata, nft, services } = asset
  const additionalInfo = metadata?.additionalInformation
  const agriMetadata =
    (additionalInfo?.agriMetadata as Record<string, unknown> | undefined) ??
    (additionalInfo?.['@context']
      ? (additionalInfo as Record<string, unknown>)
      : undefined)

  const dataset: Record<string, unknown> = {
    '@type': 'dcat:Dataset',
    '@id': id,
    'dct:identifier': id,
    'dct:title': metadata?.name,
    'dct:description': metadata?.description,
    'dct:issued': { '@type': 'xsd:dateTime', '@value': nft?.created },
    'dcat:keyword': metadata?.tags ?? [],
    'dcat:distribution': (services ?? []).map(
      (svc: {
        type: string
        serviceEndpoint: string
        datatokenAddress: string
      }) => ({
        '@type': 'dcat:Distribution',
        'dct:format': { '@id': SERVICE_TYPE_FORMAT[svc.type] ?? svc.type },
        'dcat:accessURL': { '@id': svc.serviceEndpoint },
        'dct:identifier': svc.datatokenAddress
      })
    )
  }

  if (metadata?.author) {
    dataset['dct:creator'] = {
      '@type': 'foaf:Agent',
      'foaf:name': metadata.author
    }
  }

  if (agriMetadata) {
    if (agriMetadata['dct:spatial'])
      dataset['dct:spatial'] = agriMetadata['dct:spatial']
    if (agriMetadata['dct:temporal'])
      dataset['dct:temporal'] = agriMetadata['dct:temporal']

    // dcat:theme is 0..1 in DCAT-AP — use the first concept as the primary theme IRI.
    // All concepts are also listed under dct:subject (0..n) for full classification.
    const themes = agriMetadata['dcat:theme'] as
      | Array<{ '@id': string; 'skos:prefLabel'?: unknown }>
      | undefined
    if (themes?.length) {
      const toConceptNode = (t: {
        '@id': string
        'skos:prefLabel'?: unknown
      }) => ({
        '@id': t['@id'],
        '@type': 'skos:Concept',
        ...(t['skos:prefLabel'] && { 'skos:prefLabel': t['skos:prefLabel'] })
      })
      dataset['dcat:theme'] = toConceptNode(themes[0])
      dataset['dct:subject'] = themes.map(toConceptNode)
    }
  }

  return dataset
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const chainParam = req.query.chainId
  const chainIds: number[] = chainParam
    ? (Array.isArray(chainParam) ? chainParam : [chainParam]).map(Number)
    : defaultChainIds

  const catalogId =
    `${req.headers['x-forwarded-proto'] ?? 'http'}://` +
    `${req.headers.host}${req.url?.split('?')[0]}`

  try {
    const query = buildQuery(chainIds)
    const response = await axios.post(
      `${metadataCacheUri}/api/aquarius/assets/query`,
      query,
      { headers: { 'Content-Type': 'application/json' } }
    )

    const hits = response.data?.hits?.hits ?? []
    const assets = hits.map((h: { _source: unknown }) => h._source)
    const datasets = assets.map(assetToDataset)

    const catalog = {
      '@context': DCAT_CONTEXT,
      '@type': 'dcat:Catalog',
      '@id': catalogId,
      'dct:title': 'FBK MVG Dataspace Catalog',
      'dct:description':
        'DCAT-compatible catalog of datasets published on the FBK MVG dataspace',
      'dct:issued': {
        '@type': 'xsd:date',
        '@value': new Date().toISOString().split('T')[0]
      },
      'dct:publisher': {
        '@type': 'foaf:Organization',
        '@id': 'https://www.fbk.eu',
        'foaf:name': 'Fondazione Bruno Kessler'
      },
      'dcat:dataset': datasets
    }

    res.setHeader('Content-Type', 'application/ld+json')
    return res.status(200).json(catalog)
  } catch (err) {
    const status = axios.isAxiosError(err) && err.response?.status
    const message =
      axios.isAxiosError(err) && err.response
        ? `Error ${err.response.status}: ${err.response.statusText}`
        : (err as Error).message || 'Failed to query metadata cache'
    return res.status(status || 502).json({ error: message })
  }
}

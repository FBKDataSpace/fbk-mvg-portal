import type { NextApiRequest, NextApiResponse } from 'next'
import axios from 'axios'
import appConfig from '../../../app.config'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { url } = req.body
  if (!url) {
    return res.status(400).json({ error: 'Missing url in request body' })
  }

  try {
    const response = await axios.post(
      `${appConfig.metadataImporterUri}/importer/metadata`,
      { url },
      { headers: { 'Content-Type': 'application/json' } }
    )
    return res.status(200).json(response.data)
  } catch (err) {
    const status = axios.isAxiosError(err) && err.response?.status
    const message =
      axios.isAxiosError(err) && err.response
        ? `Error ${err.response.status}: ${err.response.statusText}`
        : err.message || 'Failed to fetch metadata from importer service'
    return res.status(status || 502).json({ error: message })
  }
}

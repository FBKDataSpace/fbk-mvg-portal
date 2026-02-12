# Metadata Importer

## Overview

The publish wizard (Step 1 — Metadata) includes an **Import Metadata** button that fetches dataset metadata from external catalog sources via a dedicated importer microservice. After reviewing the response, the user can click **Apply to Form** to populate the publish form fields automatically.

Supported sources: **CKAN**, **GeoNetwork**, **STAC** catalogs.

## How It Works

1. User clicks "Import Metadata from external URL" on the publish form (Step 1).
2. A modal opens where the user pastes a dataset URL from a supported catalog.
3. The portal sends the URL to the importer service via a server-side API route (avoids CORS issues).
4. The JSON response is displayed in the modal for review.
5. Clicking **Apply to Form** maps the response fields into the Formik publish form.

## API Flow

```
Browser                    Next.js API Route               Importer Service
  │                              │                               │
  │  POST /api/metadata-import   │                               │
  │  { "url": "..." }           │                               │
  │─────────────────────────────>│  POST {importer}/metadata     │
  │                              │  { "url": "..." }             │
  │                              │──────────────────────────────>│
  │                              │         JSON response          │
  │                              │<──────────────────────────────│
  │       JSON response          │                               │
  │<─────────────────────────────│                               │
```

The Next.js API route at `/api/metadata-import` acts as a server-side proxy, so the browser never calls the importer directly (no CORS preflight issues).

## Importer Server URL

Configured in `app.config.js` as `metadataImporterUri`:

- **Environment variable**: `NEXT_PUBLIC_METADATA_IMPORTER_URI`
- **Default**: `http://localhost:5001`

The URL is shown at the bottom of the import modal for transparency.

## Response Format

The importer returns JSON with this structure:

```json
{
  "metadata": {
    "name": "Dataset Name",
    "description": "Dataset description...",
    "type": "Dataset",
    "agriMetadata": {
      "agrovocConcepts": ["agricoltura", "maize"],
      "boundingBox": { "label": "Regione Toscana", "wkt": null },
      "temporalCoverage": { "startDate": "2024-08-01", "endDate": null }
    }
  },
  "services": {
    "access": "https://example.com/dataset/...",
    "files": [
      {
        "url": "https://example.com/file1.zip",
        "format": "ZIP",
        "name": "file1.zip"
      },
      {
        "url": "https://example.com/file2.zip",
        "format": "ZIP",
        "name": "file2.zip"
      }
    ]
  },
  "source": "ckan"
}
```

## Field Mapping: Importer Response → Publish Form

### Step 1 — Metadata

| Importer Field         | Formik Field Path      | Notes                                       |
| ---------------------- | ---------------------- | ------------------------------------------- |
| `metadata.name`        | `metadata.name`        | Also copied to `metadata.nft.name`          |
| `metadata.description` | `metadata.description` | Direct copy                                 |
| `metadata.type`        | `metadata.type`        | Lowercased (e.g. `"Dataset"` → `"dataset"`) |

### Step 2 — AgriMetadata

| Importer Field                                     | Formik Field Path                                  | Notes                                                                                  |
| -------------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `metadata.agriMetadata.boundingBox.wkt`            | `metadata.agriMetadata.boundingBox.wkt`            | `null` → `""`                                                                          |
| `metadata.agriMetadata.boundingBox.label`          | `metadata.agriMetadata.boundingBox.label`          | Direct copy                                                                            |
| `metadata.agriMetadata.agrovocConcepts`            | `metadata.agriMetadata.agrovocConcepts`            | **Transform:** `string[]` → `Array<{uri: '', prefLabel: term}>` (importer has no URIs) |
| `metadata.agriMetadata.temporalCoverage.startDate` | `metadata.agriMetadata.temporalCoverage.startDate` | `null` → `""`                                                                          |
| `metadata.agriMetadata.temporalCoverage.endDate`   | `metadata.agriMetadata.temporalCoverage.endDate`   | `null` → `""`                                                                          |

### Step 3 — Services

| Importer Field        | Formik Field Path      | Notes                                                        |
| --------------------- | ---------------------- | ------------------------------------------------------------ |
| `services.files[0]`   | `services[0].files[0]` | First file becomes the primary file (`{ url, type: 'url' }`) |
| `services.files[1…N]` | `services[0].links`    | Remaining files become additional links                      |

### Not Mapped

- `services.access` — This is the source catalog URL, not the form's access type (`"access"` vs `"compute"`).
- `source` — Informational only (e.g. `"ckan"`), not stored in the form.

## Known Limitations

- **AGROVOC URIs**: The importer returns plain label strings for AGROVOC concepts (e.g. `"agricoltura"`), not full URIs. They are mapped as `{ uri: '', prefLabel: term }`. Future improvement: have the importer resolve AGROVOC URIs.
- **Single primary file**: The Ocean Protocol form supports one primary file per service. When the importer returns multiple files, only the first becomes the primary file; the rest are added as links.
- **Null values**: The importer may return `null` for optional fields (wkt, endDate). These are normalized to empty strings to match Formik initial values.

## Key Files

| File                                                             | Purpose                                                    |
| ---------------------------------------------------------------- | ---------------------------------------------------------- |
| `src/components/Publish/Metadata/ImportMetadataModal.tsx`        | Modal UI: URL input, fetch, response display, Apply button |
| `src/components/Publish/Metadata/ImportMetadataModal.module.css` | Modal styles                                               |
| `src/components/Publish/Metadata/index.tsx`                      | Import button + `onApply` mapping logic                    |
| `src/pages/api/metadata-import.ts`                               | Next.js API route (server-side proxy to importer)          |
| `app.config.js`                                                  | `metadataImporterUri` configuration                        |
| `src/@context/MarketMetadata/_types.ts`                          | `AppConfig.metadataImporterUri` type definition            |

## Authors

Created by: Miguel Pincheira & Davaadorj Battulga
Copyright (C) Fondazione Bruno Kessler - All Rights Reserved
Proprietary and confidential
February 2026

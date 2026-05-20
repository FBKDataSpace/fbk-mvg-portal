# DCAT Compatiblity changes to the UI

## Overview

Added support for additional metadata following DCAT/DCAT-AP standards. This includes:

- **Publishing**: Step 2 of the publish wizard collects additional metadata fields (geographic coverage, AGROVOC concepts, temporal coverage).
- **Editing**: A new "Edit additional metadata" tab on the asset edit page allows owners to add or update additional metadata on existing assets, reusing the same form components from the publish flow.
- **Display**: Asset detail pages show a bounding box map preview and AGROVOC term badges when additional metadata is present.
- **DCAT Catalog**: A `/api/dcat/catalog` endpoint exposes all DCAT-enabled assets as a GeoDCAT-AP 3.0–compatible JSON-LD catalog.

## Additional Metadata Fields

| Field                   | Type             | Description                            |
| ----------------------- | ---------------- | -------------------------------------- |
| Geographic Coverage     | Bounding box map | WKT polygon drawn on a map             |
| Location Name           | Text             | Human-readable name for the area       |
| AGROVOC Concepts        | Autocomplete     | Terms from the FAO AGROVOC thesaurus   |
| Temporal Coverage Start | Date             | Start date of the dataset's time range |
| Temporal Coverage End   | Date             | End date of the dataset's time range   |

## Autocomplete Data Sources

| Field            | API                                                              | Notes                                                                                            |
| ---------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| AGROVOC Concepts | [FAO AGROVOC REST API](https://agrovoc.fao.org/browse/rest/v1/)  | Searches the FAO thesaurus for agricultural terms. Min 2 chars.                                  |
| Location Search  | [Nominatim (OpenStreetMap)](https://nominatim.openstreetmap.org) | Geocodes city/region names, returns bounding boxes. Min 3 chars. Free, rate-limited (1 req/sec). |

The **Location Search** bar is embedded above the bounding box map. When a result is selected it automatically:

1. Zooms the map to the location's bounding box
2. Draws the corresponding rectangle on the map
3. Populates the WKT value and Location Name fields

## Stored Format (DCAT JSON-LD)

DCAT fields are stored **directly at the root of `metadata.additionalInformation`** as JSON-LD. There is no intermediate `agriMetadata` subkey.

```json
{
  "termsAndConditions": true,
  "gaiaXInformation": { "...": "..." },
  "@context": {
    "dcat": "http://www.w3.org/ns/dcat#",
    "dct": "http://purl.org/dc/terms/",
    "rdfs": "http://www.w3.org/2000/01/rdf-schema#",
    "skos": "http://www.w3.org/2004/02/skos/core#",
    "geo": "http://www.opengis.net/ont/geosparql#",
    "xsd": "http://www.w3.org/2001/XMLSchema#"
  },
  "dct:spatial": {
    "@type": ["dct:Location", "skos:Concept"],
    "dcat:bbox": {
      "@type": "geo:wktLiteral",
      "@value": "POLYGON((11.0 46.0, 11.5 46.0, 11.5 46.5, 11.0 46.5, 11.0 46.0))"
    },
    "skos:prefLabel": "Trentino-Alto Adige, Italy"
  },
  "dcat:theme": [
    {
      "@id": "http://aims.fao.org/aos/agrovoc/c_4397",
      "@type": "skos:Concept",
      "skos:prefLabel": {
        "@value": "maize",
        "@language": "en"
      }
    }
  ],
  "dct:temporal": {
    "@type": "dct:PeriodOfTime",
    "dcat:startDate": {
      "@type": "xsd:date",
      "@value": "2024-01-01"
    },
    "dcat:endDate": {
      "@type": "xsd:date",
      "@value": "2024-12-31"
    }
  }
}
```

This flat structure allows external tools such as the GeoDCAT wrapper to discover and promote `dct:spatial` and `dcat:theme` directly from `additionalInformation` without any special-casing.

### Legacy format (agriMetadata subkey)

Assets published before this change store DCAT fields under a nested `agriMetadata` key:

```json
{
  "additionalInformation": {
    "agriMetadata": {
      "@context": { "...": "..." },
      "dct:spatial": { "...": "..." },
      "dcat:theme": []
    }
  }
}
```

The portal handles both formats:

- **Display** (`AssetContent`, `BoundingBoxPreview`, `AgrovocTerms`) reads from root first, falling back to `agriMetadata`.
- **Edit tab** pre-fills the form from whichever format is present; saving always writes the flat format.
- **Upgrade button**: when an asset still uses the legacy subkey, an orange "Upgrade additional metadata structure" button appears on the Edit additional metadata tab. Clicking it migrates the data in place without requiring the owner to re-fill the form.
- **DCAT badge**: a purple **DCAT** badge indicates the new flat format; an orange **DCAT** badge indicates the legacy `agriMetadata` subkey and signals that an upgrade is available.
- **DCAT catalog endpoint** queries for both formats and reads fields from whichever is present.

## Metadata Importer

Step 1 (Metadata) of the publish wizard includes an **Import Metadata** button that fetches metadata from external catalog sources via a dedicated importer microservice.

Supported sources: CKAN, GeoNetwork, STAC catalogs.

The button opens a modal where the user pastes a dataset URL. The portal POSTs it to the importer service:

```
POST {metadataImporterUri}/metadata
Content-Type: application/json
{"url": "https://example.com/dataset/..."}
```

The JSON response is displayed in the modal (or an error message on failure).

### Importer Server URL

Configured in `app.config.js` as `metadataImporterUri`:

- **Environment variable**: `NEXT_PUBLIC_METADATA_IMPORTER_URI`
- **Default**: `http://localhost:5001`

### Key Files (Metadata Importer)

- `src/components/Publish/Metadata/ImportMetadataModal.tsx` - Modal component (URL input, POST request, response display)
- `src/components/Publish/Metadata/ImportMetadataModal.module.css` - Modal styles
- `src/components/Publish/Metadata/index.tsx` - Import button wired into Step 1
- `app.config.js` - `metadataImporterUri` config entry
- `src/@context/MarketMetadata/_types.ts` - `AppConfig.metadataImporterUri` type

## Key Files (Additional Metadata)

- `src/components/Publish/AgriMetadata/index.tsx` - Form fields (shared by publish and edit)
- `src/components/@shared/FormInput/InputElement/BoundingBoxMap/LocationSearch.tsx` - Nominatim geocoding autocomplete
- `src/components/@shared/FormInput/InputElement/AgrovocAutocomplete/index.tsx` - FAO AGROVOC term autocomplete
- `src/components/Publish/_utils.ts` - `transformAgriMetadata()` converts form values to DCAT JSON-LD (flat root format)
- `src/components/Asset/Edit/EditAgriMetadata.tsx` - Edit tab: reads both formats, saves flat format, exposes upgrade button for legacy assets
- `src/components/Asset/Edit/index.tsx` - Tab registration
- `src/components/Asset/AssetContent/index.tsx` - Reads `bboxWkt` and `agrovocThemes` from root or legacy subkey
- `src/components/Asset/AssetContent/MetaMain/index.tsx` - Purple DCAT badge (flat) / orange DCAT badge (legacy)
- `src/components/@shared/AssetTeaser/index.tsx` - Same badge logic on asset cards
- `src/pages/api/dcat/catalog.ts` - DCAT catalog endpoint; queries and reads both formats
- `content/publish/form.json` - Field labels and help text (agriMetadata section)

## Authors

Created by: Miguel Pincheira & Davaadorj Battulga
Copyright (C) Fondazione Bruno Kessler - All Rights Reserved
Proprietary and confidential
February 2026

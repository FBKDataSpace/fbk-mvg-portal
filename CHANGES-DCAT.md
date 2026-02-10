# AgriMetadata (DCAT) Changes

## Overview

Added support for agricultural metadata (AgriMetadata) following DCAT/DCAT-AP standards. This includes:

- **Publishing**: Step 2 of the publish wizard collects AgriMetadata fields (geographic coverage, AGROVOC concepts, temporal coverage).
- **Editing**: A new "Edit AgriMetadata" tab on the asset edit page allows owners to add or update AgriMetadata on existing assets, reusing the same form components from the publish flow.
- **Display**: Asset detail pages show a bounding box map preview and AGROVOC term badges when AgriMetadata is present.

## AgriMetadata Fields

| Field                   | Type             | Description                            |
| ----------------------- | ---------------- | -------------------------------------- |
| Geographic Coverage     | Bounding box map | WKT polygon drawn on a map             |
| Location Name           | Text             | Human-readable name for the area       |
| AGROVOC Concepts        | Autocomplete     | Terms from the FAO AGROVOC thesaurus   |
| Temporal Coverage Start | Date             | Start date of the dataset's time range |
| Temporal Coverage End   | Date             | End date of the dataset's time range   |

## Stored Format (DCAT JSON-LD)

AgriMetadata is stored in the DDO at `metadata.additionalInformation.agriMetadata` as JSON-LD:

```json
{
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

## Key Files

- `src/components/Publish/AgriMetadata/index.tsx` - Form fields (shared by publish and edit)
- `src/components/Publish/_utils.ts` - `transformAgriMetadata()` converts form values to DCAT JSON-LD
- `src/components/Asset/Edit/EditAgriMetadata.tsx` - Edit tab with reverse transform and submit
- `src/components/Asset/Edit/index.tsx` - Tab registration
- `content/publish/form.json` - Field labels and help text (agriMetadata section)

## Authors

Created by: Miguel Pincheira & Davaadorj Battulga
Copyright (C) Fondazione Bruno Kessler - All Rights Reserved
Proprietary and confidential
February 2026

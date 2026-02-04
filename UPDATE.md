Implementation Complete
I've implemented the AgriMetadata step. Here's a summary of the changes:

Files Created
File Purpose
AgriMetadata/index.tsx New step component
BoundingBoxMap/index.tsx Leaflet map wrapper
BoundingBoxMap/MapWithDraw.tsx Map with drawing controls
BoundingBoxMap/index.module.css Map styles
AgrovocAutocomplete/index.tsx AGROVOC search autocomplete
AgrovocAutocomplete/index.module.css Autocomplete styles

----- Agrovoc taken from:
const AGROVOC_API = 'https://agrovoc.fao.org/browse/rest/v1/search/'

Files Modified
File Change
\_types.ts Added FormAgriMetadata interface
form.json Added agriMetadata section with fields
\_constants.tsx Added step 2 (AgriMetadata), initial values
\_utils.ts Added transformAgriMetadata() function
Actions/index.tsx Updated step numbers for validation
InputElement/index.tsx Registered new input types

New Step Order
Metadata
AgriMetadata (NEW)
Access
Policies
Pricing
Preview
Submit

Dependencies Added
leaflet, react-leaflet@4.2.1, @react-leaflet/core@2.1.0
leaflet-draw
@types/leaflet, @types/leaflet-draw

Note
The build couldn't be verified because the environment has Node.js v14, but the project requires Node 22. Once you switch to Node 22 and run npm run build, you should be able to test the new AgriMetadata step at /publish/2.

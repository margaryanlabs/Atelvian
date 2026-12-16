// P10.3: original vector brand studies for fictional concepts only.
// Never applied to a real hotel's existing logo.
const identities=Object.freeze(Object.fromEntries(Object.entries({
  "signature": {
    "type": "serif",
    "path": "M12 48V12H60V48 M19 48V19H53V48",
    "en": "Courtyard frame",
    "ru": "Рамка внутреннего двора"
  },
  "imperial": {
    "type": "serif",
    "path": "M36 4L65 20V52L36 68L7 52V20Z M14 24L36 12L58 24",
    "en": "Ceremonial crest",
    "ru": "Парадный герб"
  },
  "metropolitan": {
    "type": "sans",
    "path": "M8 8H64V64H8Z M8 18H64 M54 18V64",
    "en": "Urban grid",
    "ru": "Городская сетка"
  },
  "mediterranean": {
    "type": "serif",
    "path": "M10 64V32A26 26 0 0 1 62 32V64 M17 64H55",
    "en": "Sunlit arch",
    "ru": "Солнечная арка"
  },
  "alpine": {
    "type": "serif",
    "path": "M4 29L23 9L36 21L49 6L68 29 M10 63H62",
    "en": "Mountain silhouette",
    "ru": "Горный силуэт"
  },
  "nordic": {
    "type": "sans",
    "path": "M10 10H62 M10 10V24 M62 10V24 M10 62H62 M10 48V62 M62 48V62",
    "en": "Precise brackets",
    "ru": "Строгая геометрия"
  },
  "heritage": {
    "type": "serif",
    "path": "M36 5C51 5 64 18 64 36S51 67 36 67S8 54 8 36S21 5 36 5Z M22 12H50 M22 60H50",
    "en": "Historic medallion",
    "ru": "Исторический медальон"
  },
  "coastal": {
    "type": "serif",
    "path": "M6 14Q21 2 36 14T66 14 M6 58Q21 46 36 58T66 58",
    "en": "Coastal rhythm",
    "ru": "Морской ритм"
  },
  "urban-loft": {
    "type": "sans",
    "path": "M8 24V8H28 M44 8H64V24 M64 48V64H44 M28 64H8V48",
    "en": "Industrial corners",
    "ru": "Индустриальные углы"
  },
  "wellness": {
    "type": "serif",
    "path": "M36 5C60 5 67 20 67 36C67 58 50 67 36 67C12 67 5 50 5 36C5 16 20 5 36 5Z M36 5Q45 12 51 9",
    "en": "Organic enclosure",
    "ru": "Органический контур"
  },
  "desert": {
    "type": "serif",
    "path": "M8 63V34Q8 10 36 5Q64 10 64 34V63 M8 63H64",
    "en": "Sculptural portal",
    "ru": "Скульптурный портал"
  },
  "avant-garde": {
    "type": "sans",
    "path": "M5 12H48L67 31V67H24L5 48Z M48 12V27H67",
    "en": "Asymmetric frame",
    "ru": "Асимметричная рамка"
  }
}).map(([id,identity])=>[id,Object.freeze(identity)])));
export function brandIdentity(id){
 return Object.hasOwn(identities,id)?identities[id]:null;
}
export const brandIdentityIds=Object.freeze(Object.keys(identities));

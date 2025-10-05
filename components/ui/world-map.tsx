"use client"

import type React from "react"

import { useState, useRef } from "react"
import { ComposableMap, Geographies, Geography, ZoomableGroup } from "react-simple-maps"
import { useEffect, useMemo } from "react"

// Define interface for the geo object
interface GeoProperties {
  ISO_A3?: string
  ADM0_A3?: string
  [key: string]: unknown
}

interface GeoObject {
  id: string | number
  properties: GeoProperties
}

const countryNumericMap: { [key: string]: string } = {
  "004": "Afghanistan",
  "008": "Albania",
  "010": "Antarctica",
  "012": "Algeria",
  "016": "American Samoa",
  "020": "Andorra",
  "024": "Angola",
  "028": "Antigua and Barbuda",
  "031": "Azerbaijan",
  "032": "Argentina",
  "036": "Australia",
  "040": "Austria",
  "044": "Bahamas",
  "048": "Bahrain",
  "050": "Bangladesh",
  "052": "Barbados",
  "056": "Belgium",
  "060": "Bermuda",
  "064": "Bhutan",
  "068": "Bolivia (Plurinational State of)",
  "070": "Bosnia and Herzegovina",
  "072": "Botswana",
  "074": "Bouvet Island",
  "076": "Brazil",
  "084": "Belize",
  "086": "British Indian Ocean Territory",
  "090": "Solomon Islands",
  "092": "Virgin Islands, British",
  "096": "Brunei Darussalam",
  "100": "Bulgaria",
  "104": "Myanmar",
  "108": "Burundi",
  "112": "Belarus",
  "116": "Cambodia",
  "120": "Cameroon",
  "124": "Canada",
  "132": "Cabo Verde",
  "136": "Cayman Islands",
  "140": "Central African Republic",
  "144": "Sri Lanka",
  "148": "Chad",
  "152": "Chile",
  "156": "China",
  "158": "Taiwan, Province of China",
  "162": "Christmas Island",
  "166": "Cocos (Keeling) Islands",
  "170": "Colombia",
  "174": "Comoros",
  "175": "Mayotte",
  "178": "Congo",
  "180": "Congo, Democratic Republic of the",
  "184": "Cook Islands",
  "188": "Costa Rica",
  "191": "Croatia",
  "192": "Cuba",
  "196": "Cyprus",
  "203": "Czechia",
  "204": "Benin",
  "208": "Denmark",
  "212": "Dominica",
  "214": "Dominican Republic",
  "218": "Ecuador",
  "222": "El Salvador",
  "226": "Equatorial Guinea",
  "231": "Ethiopia",
  "232": "Eritrea",
  "233": "Estonia",
  "234": "Faroe Islands",
  "238": "Falkland Islands (Malvinas)",
  "242": "Fiji",
  "246": "Finland",
  "250": "France",
  "254": "French Guiana",
  "258": "French Polynesia",
  "260": "French Southern Territories",
  "262": "Djibouti",
  "266": "Gabon",
  "268": "Georgia",
  "270": "Gambia",
  "275": "Palestine, State of",
  "276": "Germany",
  "288": "Ghana",
  "292": "Gibraltar",
  "300": "Greece",
  "304": "Greenland",
  "308": "Grenada",
  "312": "Guadeloupe",
  "316": "Guam",
  "320": "Guatemala",
  "324": "Guinea",
  "328": "Guyana",
  "332": "Haiti",
  "334": "Heard Island and McDonald Islands",
  "336": "Holy See",
  "340": "Honduras",
  "344": "Hong Kong",
  "348": "Hungary",
  "352": "Iceland",
  "356": "India",
  "360": "Indonesia",
  "364": "Iran (Islamic Republic of)",
  "368": "Iraq",
  "372": "Ireland",
  "376": "Israel",
  "380": "Italy",
  "388": "Jamaica",
  "392": "Japan",
  "398": "Kazakhstan",
  "400": "Jordan",
  "404": "Kenya",
  "408": "Korea, Democratic People's Republic of",
  "410": "Korea, Republic of",
  "414": "Kuwait",
  "417": "Kyrgyzstan",
  "418": "Lao People's Democratic Republic",
  "422": "Lebanon",
  "426": "Lesotho",
  "430": "Liberia",
  "434": "Libya",
  "438": "Liechtenstein",
  "440": "Lithuania",
  "442": "Luxembourg",
  "446": "Macao",
  "450": "Madagascar",
  "454": "Malawi",
  "458": "Malaysia",
  "462": "Maldives",
  "466": "Mali",
  "470": "Malta",
  "472": "Martinique",
  "478": "Mauritania",
  "480": "Mauritius",
  "484": "Mexico",
  "492": "Monaco",
  "496": "Mongolia",
  "498": "Moldova, Republic of",
  "499": "Montenegro",
  "500": "Montserrat",
  "504": "Morocco",
  "508": "Mozambique",
  "512": "Oman",
  "516": "Namibia",
  "520": "Nauru",
  "524": "Nepal",
  "528": "Netherlands",
  "531": "Curaçao",
  "533": "Aruba",
  "534": "Bouvet Island",
  "535": "Bonaire, Sint Eustatius and Saba",
  "540": "New Caledonia",
  "548": "Vanuatu",
  "554": "New Zealand",
  "558": "Nicaragua",
  "562": "Niger",
  "566": "Nigeria",
  "570": "Niue",
  "574": "Norfolk Island",
  "578": "Norway",
  "580": "Northern Mariana Islands",
  "581": "Micronesia, Federated States of",
  "583": "Marshall Islands",
  "585": "Palau",
  "586": "Pakistan",
  "591": "Panama",
  "598": "Papua New Guinea",
  "600": "Paraguay",
  "604": "Peru",
  "608": "Philippines",
  "612": "Pitcairn",
  "616": "Poland",
  "620": "Portugal",
  "630": "Puerto Rico",
  "634": "Qatar",
  "638": "Réunion",
  "642": "Romania",
  "643": "Russian Federation",
  "646": "Rwanda",
  "652": "Saint Barthélemy",
  "654": "Saint Helena, Ascension and Tristan da Cunha",
  "659": "Saint Kitts and Nevis",
  "660": "Anguilla",
  "662": "Saint Lucia",
  "663": "Saint Martin (French part)",
  "666": "Saint Pierre and Miquelon",
  "670": "Saint Vincent and the Grenadines",
  "674": "Samoa",
  "678": "San Marino",
  "682": "Saudi Arabia",
  "684": "Senegal",
  "688": "Serbia",
  "690": "Seychelles",
  "694": "Sierra Leone",
  "702": "Singapore",
  "703": "Slovakia",
  "705": "Slovenia",
  "706": "Somalia",
  "710": "South Africa",
  "716": "Zimbabwe",
  "724": "Spain",
  "732": "Western Sahara",
  "736": "Sudan",
  "740": "Suriname",
  "744": "Svalbard and Jan Mayen",
  "748": "Eswatini",
  "752": "Sweden",
  "756": "Switzerland",
  "760": "Syrian Arab Republic",
  "762": "Tajikistan",
  "764": "Thailand",
  "768": "Togo",
  "772": "Tokelau",
  "776": "Tonga",
  "780": "Trinidad and Tobago",
  "784": "United Arab Emirates",
  "788": "Tunisia",
  "792": "Turkey",
  "795": "Turkmenistan",
  "796": "Tuvalu",
  "798": "Uganda",
  "800": "Ukraine",
  "804": "United Republic of Tanzania",
  "807": "North Macedonia",
  "818": "Egypt",
  "826": "United Kingdom of Great Britain and Northern Ireland",
  "831": "Guernsey",
  "832": "Jersey",
  "833": "Isle of Man",
  "834": "Tanzania",
  "840": "United States of America",
  "850": "Virgin Islands, U.S.",
  "854": "Burkina Faso",
  "858": "Uruguay",
  "860": "Uzbekistan",
  "862": "Venezuela (Bolivarian Republic of)",
  "876": "Wallis and Futuna",
  "882": "Samoa",
  "887": "Yemen",
  "894": "Zambia"
};


const countryCodeToName = {
  AF: "Afghanistan",
  AX: "Åland Islands",
  AL: "Albania",
  DZ: "Algeria",
  AS: "American Samoa",
  AD: "Andorra",
  AO: "Angola",
  AI: "Anguilla",
  AQ: "Antarctica",
  AG: "Antigua and Barbuda",
  AR: "Argentina",
  AM: "Armenia",
  AW: "Aruba",
  AU: "Australia",
  AT: "Austria",
  AZ: "Azerbaijan",
  BS: "Bahamas",
  BH: "Bahrain",
  BD: "Bangladesh",
  BB: "Barbados",
  BY: "Belarus",
  BE: "Belgium",
  BZ: "Belize",
  BJ: "Benin",
  BM: "Bermuda",
  BT: "Bhutan",
  BO: "Bolivia",
  BQ: "Bonaire, Sint Eustatius and Saba",
  BA: "Bosnia and Herzegovina",
  BW: "Botswana",
  BV: "Bouvet Island",
  BR: "Brazil",
  IO: "British Indian Ocean Territory",
  BN: "Brunei Darussalam",
  BG: "Bulgaria",
  BF: "Burkina Faso",
  BI: "Burundi",
  KH: "Cambodia",
  CM: "Cameroon",
  CA: "Canada",
  CV: "Cabo Verde",
  KY: "Cayman Islands",
  CF: "Central African Republic",
  TD: "Chad",
  CL: "Chile",
  CN: "China",
  CX: "Christmas Island",
  CC: "Cocos (Keeling) Islands",
  CO: "Colombia",
  KM: "Comoros",
  CG: "Congo",
  CD: "Congo, Democratic Republic of the",
  CK: "Cook Islands",
  CR: "Costa Rica",
  CI: "Côte d'Ivoire",
  HR: "Croatia",
  CU: "Cuba",
  CW: "Curaçao",
  CY: "Cyprus",
  CZ: "Czechia",
  DK: "Denmark",
  DJ: "Djibouti",
  DM: "Dominica",
  DO: "Dominican Republic",
  EC: "Ecuador",
  EG: "Egypt",
  SV: "El Salvador",
  GQ: "Equatorial Guinea",
  ER: "Eritrea",
  EE: "Estonia",
  SZ: "Eswatini",
  ET: "Ethiopia",
  FK: "Falkland Islands (Malvinas)",
  FO: "Faroe Islands",
  FJ: "Fiji",
  FI: "Finland",
  FR: "France",
  GF: "French Guiana",
  PF: "French Polynesia",
  TF: "French Southern Territories",
  GA: "Gabon",
  GM: "Gambia",
  GE: "Georgia",
  DE: "Germany",
  GH: "Ghana",
  GI: "Gibraltar",
  GR: "Greece",
  GL: "Greenland",
  GD: "Grenada",
  GP: "Guadeloupe",
  GU: "Guam",
  GT: "Guatemala",
  GG: "Guernsey",
  GN: "Guinea",
  GW: "Guinea-Bissau",
  GY: "Guyana",
  HT: "Haiti",
  HM: "Heard Island and McDonald Islands",
  VA: "Holy See",
  HN: "Honduras",
  HK: "Hong Kong",
  HU: "Hungary",
  IS: "Iceland",
  IN: "India",
  ID: "Indonesia",
  IR: "Iran",
  IQ: "Iraq",
  IE: "Ireland",
  IM: "Isle of Man",
  IL: "Israel",
  IT: "Italy",
  JM: "Jamaica",
  JP: "Japan",
  JE: "Jersey",
  JO: "Jordan",
  KZ: "Kazakhstan",
  KE: "Kenya",
  KI: "Kiribati",
  KP: "North Korea",
  KR: "South Korea",
  KW: "Kuwait",
  KG: "Kyrgyzstan",
  LA: "Lao People's Democratic Republic",
  LV: "Latvia",
  LB: "Lebanon",
  LS: "Lesotho",
  LR: "Liberia",
  LY: "Libya",
  LI: "Liechtenstein",
  LT: "Lithuania",
  LU: "Luxembourg",
  MO: "Macao",
  MG: "Madagascar",
  MW: "Malawi",
  MY: "Malaysia",
  MV: "Maldives",
  ML: "Mali",
  MT: "Malta",
  MH: "Marshall Islands",
  MQ: "Martinique",
  MR: "Mauritania",
  MU: "Mauritius",
  YT: "Mayotte",
  MX: "Mexico",
  FM: "Micronesia",
  MD: "Moldova",
  MC: "Monaco",
  MN: "Mongolia",
  ME: "Montenegro",
  MS: "Montserrat",
  MA: "Morocco",
  MZ: "Mozambique",
  MM: "Myanmar",
  NA: "Namibia",
  NR: "Nauru",
  NP: "Nepal",
  NL: "Netherlands",
  NC: "New Caledonia",
  NZ: "New Zealand",
  NI: "Nicaragua",
  NE: "Niger",
  NG: "Nigeria",
  NU: "Niue",
  NF: "Norfolk Island",
  MK: "North Macedonia",
  MP: "Northern Mariana Islands",
  NO: "Norway",
  OM: "Oman",
  PK: "Pakistan",
  PW: "Palau",
  PS: "Palestine",
  PA: "Panama",
  PG: "Papua New Guinea",
  PY: "Paraguay",
  PE: "Peru",
  PH: "Philippines",
  PN: "Pitcairn",
  PL: "Poland",
  PT: "Portugal",
  PR: "Puerto Rico",
  QA: "Qatar",
  RE: "Réunion",
  RO: "Romania",
  RU: "Russia",
  RW: "Rwanda",
  BL: "Saint Barthélemy",
  SH: "Saint Helena, Ascension and Tristan da Cunha",
  KN: "Saint Kitts and Nevis",
  LC: "Saint Lucia",
  MF: "Saint Martin (French part)",
  PM: "Saint Pierre and Miquelon",
  VC: "Saint Vincent and the Grenadines",
  WS: "Samoa",
  SM: "San Marino",
  ST: "Sao Tome and Principe",
  SA: "Saudi Arabia",
  SN: "Senegal",
  RS: "Serbia",
  SC: "Seychelles",
  SL: "Sierra Leone",
  SG: "Singapore",
  SX: "Sint Maarten (Dutch part)",
  SK: "Slovakia",
  SI: "Slovenia",
  SB: "Solomon Islands",
  SO: "Somalia",
  ZA: "South Africa",
  GS: "South Georgia and the South Sandwich Islands",
  SS: "South Sudan",
  ES: "Spain",
  LK: "Sri Lanka",
  SD: "Sudan",
  SR: "Suriname",
  SJ: "Svalbard and Jan Mayen",
  SE: "Sweden",
  CH: "Switzerland",
  SY: "Syria",
  TW: "Taiwan",
  TJ: "Tajikistan",
  TZ: "Tanzania",
  TH: "Thailand",
  TL: "Timor-Leste",
  TG: "Togo",
  TK: "Tokelau",
  TO: "Tonga",
  TT: "Trinidad and Tobago",
  TN: "Tunisia",
  TR: "Turkey",
  TM: "Turkmenistan",
  TC: "Turks and Caicos Islands",
  TV: "Tuvalu",
  UG: "Uganda",
  UA: "Ukraine",
  AE: "United Arab Emirates",
  GB: "United Kingdom",
  US: "United States of America",
  UM: "United States Minor Outlying Islands",
  UY: "Uruguay",
  UZ: "Uzbekistan",
  VU: "Vanuatu",
  VE: "Venezuela",
  VN: "Vietnam",
  VG: "British Virgin Islands",
  VI: "United States Virgin Islands",
  WF: "Wallis and Futuna",
  EH: "Western Sahara",
  YE: "Yemen",
  ZM: "Zambia",
  ZW: "Zimbabwe",
  XK: "Kosovo",
  // Custom fallback
  Unknown: "Unknown"
};


interface CountryData {
  [key: string]: number // country ISO code -> percentage
}

interface WorldMapProps {
  data: CountryData
}

// World map topology URL
const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json"

const WorldMap = ({ data }: WorldMapProps) => {
  const [hoveredCountry, setHoveredCountry] = useState<{
    name: string
    percentage: number
    code: string
  } | null>(null)
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 })
  const mapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    console.log("This is country data:", data);
  }, [data])

    const dataByCountryName = useMemo(() => {
        if (!data) return {};
        const result: { [key: string]: number } = {}
        Object.entries(data).forEach(([code, value]) => {
            const name = countryCodeToName[code as keyof typeof countryCodeToName] || code
            result[name] = value
        })
        return result
    }, [data])

    useEffect(() => {
        console.log("This is computed country data:", dataByCountryName);
    }, [dataByCountryName])

  // Get color based on percentage - try multiple country code fields
  const getCountryColor = (geo: GeoObject) => {
    const countryName = getCountryName(geo);
    if (countryName === "Unknown") return "#f1f5f9";
    const percentage = dataByCountryName[countryName];
    const percentage_as_number = Number(percentage);

      if (percentage_as_number && percentage_as_number > 0) {
        if (percentage_as_number >= 30) return "#1e40af" // dark blue
        if (percentage_as_number >= 20) return "#3b82f6" // medium blue
        if (percentage_as_number >= 10) return "#60a5fa" // light blue
        if (percentage_as_number >= 5) return "#93c5fd" // lighter blue
        return "#dbeafe" // very light blue
      }

    return "#f1f5f9" // light gray for no data
  }

  // Country name mapping for better display
  const getCountryName = (geo: GeoObject) => {
    return countryNumericMap[String(geo.id)] || "Unknown";
  }

  const handleMouseEnter = (geo: GeoObject, event: React.MouseEvent) => {
    const countryName = getCountryName(geo)
    const percentage = dataByCountryName[countryName]

    // Get the country code for debugging
    const countryCode = geo.properties.ISO_A3 || geo.properties.ADM0_A3 || String(geo.id)


    setHoveredCountry({
      name: countryName,
      percentage: percentage,
      code: countryCode,
    })

    // Get position relative to the map container
    if (mapRef.current) {
      const rect = mapRef.current.getBoundingClientRect()
      setTooltipPosition({
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      })
    }
  }

  const handleMouseLeave = () => {
    setHoveredCountry(null)
  }

  const handleMouseMove = (event: React.MouseEvent) => {
    if (hoveredCountry && mapRef.current) {
      const rect = mapRef.current.getBoundingClientRect()
      setTooltipPosition({
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      })
    }
  }

  return (
    <div ref={mapRef} className="relative w-full h-full bg-slate-50 rounded-lg overflow-hidden">
      {/* Tooltip */}
      {hoveredCountry && (
        <div
          className="absolute z-20 bg-[#020817] shadow-lg rounded-lg p-3 border pointer-events-none"
          style={{
            left: tooltipPosition.x + 10,
            top: tooltipPosition.y - 60,
          }}
        >
          <div className="font-medium">{hoveredCountry.name}</div>
          <div className="text-sm text-gray-200">
            {hoveredCountry.percentage > 0 ? `${hoveredCountry.percentage}% of traffic` : "No data available"}
          </div>
        </div>
      )}

      {/* Map */}
      <ComposableMap
        projectionConfig={{
          scale: 140,
        }}
        width={800}
        height={400}
        className="w-full h-full"
        onMouseMove={handleMouseMove}
        style={{ background: "#020817"}}
      >
        <ZoomableGroup>
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => {
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={getCountryColor(geo)}
                    stroke="#4B5563"
                    strokeWidth={0.5}
                    onMouseEnter={(event) => handleMouseEnter(geo, event)}
                    onMouseLeave={handleMouseLeave}
                    style={{
                      default: {
                        outline: "none",
                      },
                      hover: {
                        fill: "#F53E3E",
                        outline: "none",
                        cursor: "pointer",
                      },
                      pressed: {
                        fill: "#E42E2E",
                        outline: "none",
                      },
                    }}
                  />
                )
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-[#020817] shadow-lg rounded-lg p-3 border">
        <div className="text-sm font-medium mb-2">Traffic Distribution</div>
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-800 rounded"></div>
            <span>30%+ traffic</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-600 rounded"></div>
            <span>20-30%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-400 rounded"></div>
            <span>10-20%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-200 rounded"></div>
            <span>5-10%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-100 rounded"></div>
            <span>1-5%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-gray-200 rounded"></div>
            <span>No data</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WorldMap

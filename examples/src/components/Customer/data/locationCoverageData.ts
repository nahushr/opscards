import type { CompanyLocationCountryOption } from "@simplishelf/opscards";

/**
 * Prop-driven Country -> State -> City dataset for CompanySettingsForm showcase.
 * In production apps (like UltimateCompany-2), pass the full `country-state-city` dataset from `@simplishelf/polyform`.
 */
export const SAMPLE_LOCATION_COVERAGE: readonly CompanyLocationCountryOption[] = [
  {
    name: "United States",
    code: "US",
    flag: "🇺🇸",
    states: [
      { name: "Texas", cities: ["Austin", "Dallas", "Houston", "San Antonio", "Fort Worth"] },
      { name: "California", cities: ["San Francisco", "Los Angeles", "San Diego", "San Jose", "Sacramento"] },
      { name: "Illinois", cities: ["Chicago", "Naperville", "Aurora", "Joliet", "Rockford"] },
      { name: "New York", cities: ["New York", "Buffalo", "Rochester", "Albany", "Syracuse"] },
      { name: "Florida", cities: ["Miami", "Orlando", "Tampa", "Jacksonville", "Fort Lauderdale"] },
      { name: "Washington", cities: ["Seattle", "Bellevue", "Tacoma", "Spokane", "Redmond"] },
    ],
  },
  {
    name: "Canada",
    code: "CA",
    flag: "🇨🇦",
    states: [
      { name: "Ontario", cities: ["Toronto", "Ottawa", "Mississauga", "Hamilton", "London"] },
      { name: "British Columbia", cities: ["Vancouver", "Victoria", "Burnaby", "Surrey", "Kelowna"] },
      { name: "Quebec", cities: ["Montreal", "Quebec City", "Laval", "Gatineau"] },
      { name: "Alberta", cities: ["Calgary", "Edmonton", "Red Deer", "Lethbridge"] },
    ],
  },
  {
    name: "United Kingdom",
    code: "GB",
    flag: "🇬🇧",
    states: [
      { name: "England", cities: ["London", "Manchester", "Birmingham", "Bristol", "Leeds"] },
      { name: "Scotland", cities: ["Edinburgh", "Glasgow", "Aberdeen"] },
      { name: "Wales", cities: ["Cardiff", "Swansea", "Newport"] },
      { name: "Northern Ireland", cities: ["Belfast", "Derry"] },
    ],
  },
  {
    name: "India",
    code: "IN",
    flag: "🇮🇳",
    states: [
      { name: "Maharashtra", cities: ["Mumbai", "Pune", "Nagpur", "Thane", "Nashik"] },
      { name: "Karnataka", cities: ["Bengaluru", "Mysuru", "Hubballi", "Mangaluru"] },
      { name: "Gujarat", cities: ["Ahmedabad", "Surat", "Vadodara", "Rajkot"] },
      { name: "Delhi", cities: ["New Delhi", "Dwarka", "Rohini", "Saket"] },
      { name: "Tamil Nadu", cities: ["Chennai", "Coimbatore", "Madurai"] },
    ],
  },
  {
    name: "Australia",
    code: "AU",
    flag: "🇦🇺",
    states: [
      { name: "New South Wales", cities: ["Sydney", "Newcastle", "Wollongong"] },
      { name: "Victoria", cities: ["Melbourne", "Geelong", "Ballarat"] },
      { name: "Queensland", cities: ["Brisbane", "Gold Coast", "Cairns"] },
      { name: "Western Australia", cities: ["Perth", "Fremantle"] },
    ],
  },
  {
    name: "Germany",
    code: "DE",
    flag: "🇩🇪",
    states: [
      { name: "Bavaria", cities: ["Munich", "Nuremberg", "Augsburg"] },
      { name: "Berlin", cities: ["Berlin"] },
      { name: "Hamburg", cities: ["Hamburg"] },
      { name: "North Rhine-Westphalia", cities: ["Cologne", "Düsseldorf", "Dortmund"] },
    ],
  },
  {
    name: "France",
    code: "FR",
    flag: "🇫🇷",
    states: [
      { name: "Île-de-France", cities: ["Paris", "Versailles", "Boulogne-Billancourt"] },
      { name: "Auvergne-Rhône-Alpes", cities: ["Lyon", "Grenoble", "Annecy"] },
      { name: "Provence-Alpes-Côte d'Azur", cities: ["Marseille", "Nice", "Cannes"] },
    ],
  },
  {
    name: "Netherlands",
    code: "NL",
    flag: "🇳🇱",
    states: [
      { name: "North Holland", cities: ["Amsterdam", "Haarlem"] },
      { name: "South Holland", cities: ["Rotterdam", "The Hague", "Leiden"] },
      { name: "Utrecht", cities: ["Utrecht", "Amersfoort"] },
    ],
  },
  {
    name: "Spain",
    code: "ES",
    flag: "🇪🇸",
    states: [
      { name: "Madrid", cities: ["Madrid", "Alcalá de Henares"] },
      { name: "Catalonia", cities: ["Barcelona", "Girona", "Tarragona"] },
      { name: "Valencian Community", cities: ["Valencia", "Alicante"] },
    ],
  },
  {
    name: "Italy",
    code: "IT",
    flag: "🇮🇹",
    states: [
      { name: "Lombardy", cities: ["Milan", "Bergamo", "Brescia"] },
      { name: "Lazio", cities: ["Rome"] },
      { name: "Tuscany", cities: ["Florence", "Pisa", "Siena"] },
    ],
  },
  {
    name: "Mexico",
    code: "MX",
    flag: "🇲🇽",
    states: [
      { name: "Mexico City", cities: ["Mexico City"] },
      { name: "Jalisco", cities: ["Guadalajara", "Zapopan"] },
      { name: "Nuevo León", cities: ["Monterrey", "San Pedro Garza García"] },
    ],
  },
  {
    name: "Brazil",
    code: "BR",
    flag: "🇧🇷",
    states: [
      { name: "São Paulo", cities: ["São Paulo", "Campinas", "Santos"] },
      { name: "Rio de Janeiro", cities: ["Rio de Janeiro", "Niterói"] },
    ],
  },
  {
    name: "Singapore",
    code: "SG",
    flag: "🇸🇬",
    states: [
      { name: "Central Region", cities: ["Singapore"] },
      { name: "East Region", cities: ["Tampines", "Pasir Ris"] },
    ],
  },
  {
    name: "Japan",
    code: "JP",
    flag: "🇯🇵",
    states: [
      { name: "Tokyo", cities: ["Shibuya", "Shinjuku", "Chiyoda", "Minato"] },
      { name: "Osaka", cities: ["Osaka", "Sakai"] },
      { name: "Kanagawa", cities: ["Yokohama", "Kawasaki"] },
    ],
  },
  {
    name: "United Arab Emirates",
    code: "AE",
    flag: "🇦🇪",
    states: [
      { name: "Dubai", cities: ["Dubai"] },
      { name: "Abu Dhabi", cities: ["Abu Dhabi", "Al Ain"] },
      { name: "Sharjah", cities: ["Sharjah"] },
    ],
  },
  {
    name: "New Zealand",
    code: "NZ",
    flag: "🇳🇿",
    states: [
      { name: "Auckland", cities: ["Auckland"] },
      { name: "Wellington", cities: ["Wellington"] },
      { name: "Canterbury", cities: ["Christchurch"] },
    ],
  },
];

import { joinNonEmpty, pickFirst } from '../services/formatters.js'
import { matchesKeywords, pick, randomDigits, resolveDefaultStreet } from './helpers.js'

export const IN_AREAS = [
  { id: 'MUMBAI', label: 'Mumbai / मुंबई' },
  { id: 'DELHI', label: 'Delhi / दिल्ली' },
  { id: 'BENGALURU', label: 'Bengaluru / बेंगलुरु' },
  { id: 'HYDERABAD', label: 'Hyderabad / हैदराबाद' },
  { id: 'CHENNAI', label: 'Chennai / चेन्नई' },
  { id: 'PUNE', label: 'Pune / पुणे' }
]

export const region = {
  id: 'IN',
  label: 'India',
  nativeLabel: '印度',
  shortLabel: 'India',
  flag: '🇮🇳',
  countryCode: 'in',
  languageHeader: 'en-IN,en;q=0.9,hi;q=0.6',
  subregionLabel: 'City',
  subregionLabelNative: '城市',
  adminLabel: 'State',
  adminLabelNative: '邦',
  postalLabel: 'PIN code',
  postalLabelNative: '邮编',
  subregions: IN_AREAS,
  keywords: {
    MUMBAI: ['mumbai', 'मुंबई', 'maharashtra', 'महाराष्ट्र', 'in-mh', 'bandra', 'andheri', 'worli', 'colaba', 'kurla', 'dadar'],
    DELHI: ['delhi', 'new delhi', 'दिल्ली', 'in-dl', 'connaught', 'raisina', 'नयी दिल्ली', 'saket', 'karol bagh'],
    BENGALURU: ['bengaluru', 'bangalore', 'बेंगलुरु', 'karnataka', 'in-ka', 'koramangala', 'indiranagar', 'jayanagar'],
    HYDERABAD: ['hyderabad', 'हैदराबाद', 'telangana', 'in-ts', 'banjara', 'gachibowli', 'nampally', 'jubilee hills'],
    CHENNAI: ['chennai', 'चेन्नई', 'tamil nadu', 'in-tn', 'adyar', 't nagar', 'tnagar', 'mylapore', 'guindy', 'anna nagar'],
    PUNE: ['pune', 'पुणे', 'koregaon', 'kothrud', 'viman nagar', 'shivajinagar', 'baner', 'aundh']
  },
  seeds: {
    MUMBAI: [
      { lat: 19.0596, lng: 72.8295 },
      { lat: 18.9388, lng: 72.8354 },
      { lat: 18.922, lng: 72.8347 },
      { lat: 19.0176, lng: 72.8562 },
      { lat: 19.1197, lng: 72.8464 },
      { lat: 19.0607, lng: 72.8362 },
      { lat: 19.0728, lng: 72.8826 },
      { lat: 19.0022, lng: 72.8416 },
      { lat: 19.1136, lng: 72.8697 },
      { lat: 19.1663, lng: 72.8526 }
    ],
    DELHI: [
      { lat: 28.6328, lng: 77.2197 },
      { lat: 28.6139, lng: 77.209 },
      { lat: 28.5245, lng: 77.1855 },
      { lat: 28.5672, lng: 77.21 },
      { lat: 28.6507, lng: 77.2303 },
      { lat: 28.5355, lng: 77.241 },
      { lat: 28.5921, lng: 77.229 },
      { lat: 28.6448, lng: 77.1889 },
      { lat: 28.5494, lng: 77.2535 },
      { lat: 28.6692, lng: 77.116 }
    ],
    BENGALURU: [
      { lat: 12.9716, lng: 77.5946 },
      { lat: 12.9352, lng: 77.6245 },
      { lat: 12.9784, lng: 77.6408 },
      { lat: 12.9279, lng: 77.6271 },
      { lat: 13.0068, lng: 77.5696 },
      { lat: 12.9592, lng: 77.6974 },
      { lat: 12.9121, lng: 77.6446 },
      { lat: 12.9698, lng: 77.7499 },
      { lat: 12.9982, lng: 77.553 },
      { lat: 12.925, lng: 77.5938 }
    ],
    HYDERABAD: [
      { lat: 17.385, lng: 78.4867 },
      { lat: 17.4065, lng: 78.4772 },
      { lat: 17.4448, lng: 78.3498 },
      { lat: 17.3616, lng: 78.4747 },
      { lat: 17.4375, lng: 78.4483 },
      { lat: 17.4504, lng: 78.3811 },
      { lat: 17.4156, lng: 78.4347 },
      { lat: 17.4319, lng: 78.407 },
      { lat: 17.4399, lng: 78.4983 },
      { lat: 17.4948, lng: 78.3996 }
    ],
    CHENNAI: [
      { lat: 13.0418, lng: 80.2341 },
      { lat: 13.0067, lng: 80.2574 },
      { lat: 13.0338, lng: 80.2686 },
      { lat: 13.085, lng: 80.2101 },
      { lat: 13.0068, lng: 80.2206 },
      { lat: 12.9815, lng: 80.218 },
      { lat: 13.0674, lng: 80.2376 },
      { lat: 13.05, lng: 80.2508 },
      { lat: 12.9716, lng: 80.2432 },
      { lat: 13.0732, lng: 80.2609 }
    ],
    PUNE: [
      { lat: 18.5362, lng: 73.8939 },
      { lat: 18.5308, lng: 73.8475 },
      { lat: 18.5679, lng: 73.9143 },
      { lat: 18.5074, lng: 73.8077 },
      { lat: 18.559, lng: 73.7868 },
      { lat: 18.5204, lng: 73.8567 },
      { lat: 18.5529, lng: 73.8797 },
      { lat: 18.5089, lng: 73.9259 },
      { lat: 18.4967, lng: 73.8602 },
      { lat: 18.5913, lng: 73.7389 }
    ]
  },
  givenNames: [
    { native: 'आरव', latin: 'Aarav', gender: 'Male' },
    { native: 'विवान', latin: 'Vivaan', gender: 'Male' },
    { native: 'आदित्य', latin: 'Aditya', gender: 'Male' },
    { native: 'विहान', latin: 'Vihaan', gender: 'Male' },
    { native: 'अर्जुन', latin: 'Arjun', gender: 'Male' },
    { native: 'रोहन', latin: 'Rohan', gender: 'Male' },
    { native: 'कबीर', latin: 'Kabir', gender: 'Male' },
    { native: 'राहुल', latin: 'Rahul', gender: 'Male' },
    { native: 'सिद्धार्थ', latin: 'Siddharth', gender: 'Male' },
    { native: 'करन', latin: 'Karan', gender: 'Male' },
    { native: 'इशान', latin: 'Ishaan', gender: 'Male' },
    { native: 'नितिन', latin: 'Nitin', gender: 'Male' },
    { native: 'अखिल', latin: 'Akhil', gender: 'Male' },
    { native: 'प्रणव', latin: 'Pranav', gender: 'Male' },
    { native: 'निखिल', latin: 'Nikhil', gender: 'Male' },
    { native: 'वरुण', latin: 'Varun', gender: 'Male' },
    { native: 'आर्यन', latin: 'Aryan', gender: 'Male' },
    { native: 'हर्ष', latin: 'Harsh', gender: 'Male' },
    { native: 'देव', latin: 'Dev', gender: 'Male' },
    { native: 'अभिषेक', latin: 'Abhishek', gender: 'Male' },
    { native: 'संदीप', latin: 'Sandeep', gender: 'Male' },
    { native: 'विक्रम', latin: 'Vikram', gender: 'Male' },
    { native: 'आयुष', latin: 'Ayush', gender: 'Male' },
    { native: 'गौरव', latin: 'Gaurav', gender: 'Male' },
    { native: 'अनन्या', latin: 'Ananya', gender: 'Female' },
    { native: 'मेधा', latin: 'Medha', gender: 'Female' },
    { native: 'आध्या', latin: 'Aadhya', gender: 'Female' },
    { native: 'दीया', latin: 'Diya', gender: 'Female' },
    { native: 'काव्या', latin: 'Kavya', gender: 'Female' },
    { native: 'प्रिया', latin: 'Priya', gender: 'Female' },
    { native: 'नेहा', latin: 'Neha', gender: 'Female' },
    { native: 'मीरा', latin: 'Meera', gender: 'Female' },
    { native: 'सारा', latin: 'Sara', gender: 'Female' },
    { native: 'रिया', latin: 'Riya', gender: 'Female' },
    { native: 'तारा', latin: 'Tara', gender: 'Female' },
    { native: 'निशा', latin: 'Nisha', gender: 'Female' },
    { native: 'अदिति', latin: 'Aditi', gender: 'Female' },
    { native: 'ईशा', latin: 'Isha', gender: 'Female' },
    { native: 'श्रेया', latin: 'Shreya', gender: 'Female' },
    { native: 'पूजा', latin: 'Pooja', gender: 'Female' },
    { native: 'अंजलि', latin: 'Anjali', gender: 'Female' },
    { native: 'स्नेहा', latin: 'Sneha', gender: 'Female' },
    { native: 'तनवी', latin: 'Tanvi', gender: 'Female' },
    { native: 'कृतिका', latin: 'Kritika', gender: 'Female' },
    { native: 'नंदिनी', latin: 'Nandini', gender: 'Female' },
    { native: 'रोशनी', latin: 'Roshni', gender: 'Female' },
    { native: 'दिव्या', latin: 'Divya', gender: 'Female' },
    { native: 'आकांक्षा', latin: 'Akanksha', gender: 'Female' }
  ],
  familyNames: [
    { native: 'शर्मा', latin: 'Sharma' },
    { native: 'पटेल', latin: 'Patel' },
    { native: 'रेड्डी', latin: 'Reddy' },
    { native: 'अय्यर', latin: 'Iyer' },
    { native: 'वर्मा', latin: 'Verma' },
    { native: 'गुप्ता', latin: 'Gupta' },
    { native: 'मेहता', latin: 'Mehta' },
    { native: 'नायर', latin: 'Nair' },
    { native: 'राव', latin: 'Rao' },
    { native: 'सिंह', latin: 'Singh' },
    { native: 'कुमार', latin: 'Kumar' },
    { native: 'जोशी', latin: 'Joshi' },
    { native: 'कुलकर्णी', latin: 'Kulkarni' },
    { native: 'देशमुख', latin: 'Deshmukh' },
    { native: 'बंसल', latin: 'Bansal' },
    { native: 'कपूर', latin: 'Kapoor' },
    { native: 'मल्होत्रा', latin: 'Malhotra' },
    { native: 'चोपड़ा', latin: 'Chopra' },
    { native: 'सेन', latin: 'Sen' },
    { native: 'दास', latin: 'Das' },
    { native: 'अग्रवाल', latin: 'Agarwal' },
    { native: 'सुब्रमण्यन', latin: 'Subramanian' },
    { native: 'भट्ट', latin: 'Bhatt' },
    { native: 'मिश्रा', latin: 'Mishra' },
    { native: 'पांडे', latin: 'Pandey' },
    { native: 'तिवारी', latin: 'Tiwari' },
    { native: 'दुबे', latin: 'Dubey' },
    { native: 'शुक्ला', latin: 'Shukla' },
    { native: 'सक्सेना', latin: 'Saxena' },
    { native: 'खन्ना', latin: 'Khanna' },
    { native: 'अरोड़ा', latin: 'Arora' },
    { native: 'सेठी', latin: 'Sethi' },
    { native: 'बोस', latin: 'Bose' },
    { native: 'मुखर्जी', latin: 'Mukherjee' },
    { native: 'चटर्जी', latin: 'Chatterjee' },
    { native: 'बनर्जी', latin: 'Banerjee' },
    { native: 'चौधरी', latin: 'Chaudhary' },
    { native: 'यादव', latin: 'Yadav' },
    { native: 'जाधव', latin: 'Jadhav' },
    { native: 'पवार', latin: 'Pawar' },
    { native: 'शिंदे', latin: 'Shinde' },
    { native: 'मेनन', latin: 'Menon' },
    { native: 'पिल्लई', latin: 'Pillai' },
    { native: 'वेंकटरमन', latin: 'Venkataraman' },
    { native: 'कृष्णन', latin: 'Krishnan' },
    { native: 'रॉय', latin: 'Roy' },
    { native: 'घोष', latin: 'Ghosh' },
    { native: 'आनंद', latin: 'Anand' }
  ],
  phonePrefixes: {
    MUMBAI: ['9820', '9821', '9819'],
    DELHI: ['9810', '9811', '9818'],
    BENGALURU: ['9845', '9880', '9900'],
    HYDERABAD: ['9848', '9849', '9866'],
    CHENNAI: ['9840', '9841', '9884'],
    PUNE: ['9822', '9823', '9850']
  },
  jitter: 0.02,
  timeoutMs: 25000,
  nameStyle: 'given-family',
  nativeJoiner: ' ',

  matchCountry (address) {
    return (address.country_code || '').toLowerCase() === this.countryCode
  },

  matchesSubregion (subregionId, address, data) {
    return matchesKeywords(this.keywords[subregionId], address, data)
  },

  resolveStreet (address, stage) {
    return resolveDefaultStreet(address, stage)
  },

  resolveLocality (address) {
    return pickFirst(address.city, address.town, address.municipality)
  },

  resolveDistrict (address) {
    const candidates = [address.suburb, address.neighbourhood, address.quarter, address.city_district]
    const latin = candidates.find(item => typeof item === 'string' && /[A-Za-z]/.test(item.trim()))
    return latin ? latin.trim() : pickFirst(...candidates)
  },

  resolveAdmin (address) {
    return pickFirst(address.state, address.province, address.region)
  },

  resolvePostalCode (address) {
    const text = String(address.postcode ?? '').trim()
    return text || 'N/A'
  },

  isValid ({ street, locality, district, admin, postal, stage }) {
    return stage === 'relaxed'
      ? Boolean(admin && (locality || district) && street)
      : Boolean(admin && locality && street && postal !== 'N/A')
  },

  format ({ street, locality, district, admin, postalCode, country }) {
    return joinNonEmpty([
      street,
      locality,
      district,
      admin,
      postalCode !== 'N/A' ? postalCode : '',
      country
    ])
  },

  getSeedCoordinates (subregionId, scope = 'subregion') {
    if (scope === 'region') {
      return Object.values(this.seeds).flat()
    }

    return this.seeds[subregionId] || Object.values(this.seeds).flat()
  },

  getSeedScopes () {
    return ['subregion']
  },

  shouldCycleSeeds () {
    return false
  },

  getJitter () {
    return this.jitter
  },

  preferExactSeed () {
    return false
  },

  buildFullName (person, native) {
    if (native) {
      return `${person.nativeGiven} ${person.nativeFamily}`.trim()
    }

    return `${person.latinGiven} ${person.latinFamily}`.trim()
  },

  buildPhone (subregionId) {
    const prefixes = this.phonePrefixes[subregionId] || Object.values(this.phonePrefixes).flat()
    const prefix = pick(prefixes)
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label?.split('/')[0]?.trim() || subregionId
    const d3a = randomDigits(3)
    const d3b = randomDigits(3)
    const phone = `+91 ${prefix} ${d3a} ${d3b}`

    return {
      prefix,
      callingCode: '+91',
      national: `${prefix}${d3a}${d3b}`,
      phone,
      explanation: `Do the phone numbers match the region? Yes. We use 10-digit Indian mobile prefixes for ${areaLabel} so phone numbers pass sign-up checks.`
    }
  }
}

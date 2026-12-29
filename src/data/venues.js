export const CITY_VENUES = {
  mumbai: [
    { id: 'mum-pvr-icon', name: 'PVR ICON: Phoenix Palladium, Lower Parel', area: 'Lower Parel', amenities: ['M-Ticket', 'Food & Beverage', 'Dolby Atmos', 'Recliners'], cancelable: true },
    { id: 'mum-inox-nariman', name: 'INOX: Nariman Point (CR2)', area: 'South Mumbai', amenities: ['M-Ticket', 'Food & Beverage', 'INSIGNIA'], cancelable: true },
    { id: 'mum-cinepolis-andheri', name: 'Cinepolis: Fun Republic, Andheri West', area: 'Andheri West', amenities: ['M-Ticket', 'Food & Beverage', '4DX'], cancelable: true },
    { id: 'mum-imax-wadala', name: 'Miraj IMAX: Wadala', area: 'Wadala', amenities: ['M-Ticket', 'IMAX', 'Free Parking'], cancelable: false },
  ],
  delhi: [
    { id: 'del-pvr-select', name: 'PVR Director’s Cut: Ambience Mall, Vasant Kunj', area: 'Vasant Kunj', amenities: ['M-Ticket', 'Food & Beverage', 'Recliners'], cancelable: true },
    { id: 'del-inox-cp', name: 'INOX: Odeon, Connaught Place', area: 'Central Delhi', amenities: ['M-Ticket', 'Food & Beverage', 'Dolby Atmos'], cancelable: true },
    { id: 'del-cinepolis-dlf', name: 'Cinepolis: DLF Avenue, Saket', area: 'Saket', amenities: ['M-Ticket', 'Food & Beverage', '4DX'], cancelable: true },
  ],
  bengaluru: [
    { id: 'blr-pvr-orion', name: 'PVR: Orion Mall, Dr Rajkumar Road', area: 'Rajajinagar', amenities: ['M-Ticket', 'IMAX', 'Food & Beverage'], cancelable: true },
    { id: 'blr-inox-garuda', name: 'INOX: Garuda Mall, Magrath Road', area: 'MG Road', amenities: ['M-Ticket', 'Food & Beverage', 'INSIGNIA'], cancelable: true },
    { id: 'blr-cinepolis-nexus', name: 'Cinepolis: Nexus Shantiniketan', area: 'Whitefield', amenities: ['M-Ticket', '4DX', 'Food & Beverage'], cancelable: true },
    { id: 'blr-urvashi', name: 'Urvashi Digital 4K Cinema', area: 'Lalbagh Road', amenities: ['M-Ticket', 'Dolby Atmos', 'Parking'], cancelable: false },
  ],
  hyderabad: [
    { id: 'hyd-amb', name: 'AMB Cinemas: Gachibowli', area: 'Gachibowli', amenities: ['M-Ticket', 'Dolby Atmos', 'M-Lounge'], cancelable: true },
    { id: 'hyd-prasads', name: 'Prasads Multiplex: Necklaces Road', area: 'Khairatabad', amenities: ['M-Ticket', 'PCX Screen', 'Food Court'], cancelable: true },
    { id: 'hyd-pvr-nexus', name: 'PVR: Nexus Mall, Kukatpally', area: 'Kukatpally', amenities: ['M-Ticket', '4DX', 'Food & Beverage'], cancelable: true },
  ],
  default: [
    { id: 'gen-pvr', name: 'PVR Cinemas: Central Grand Mall', area: 'City Center', amenities: ['M-Ticket', 'Food & Beverage', 'Dolby Atmos'], cancelable: true },
    { id: 'gen-inox', name: 'INOX: City Plaza Multiplex', area: 'Downtown', amenities: ['M-Ticket', 'Food & Beverage', 'Recliners'], cancelable: true },
    { id: 'gen-cinepolis', name: 'Cinepolis: Riverfront Promenade', area: 'West Avenue', amenities: ['M-Ticket', '4DX', 'Food & Beverage'], cancelable: false },
  ],
};

export function getVenuesForCity(cityId) {
  return CITY_VENUES[cityId] || CITY_VENUES.default;
}

const BASE_SHOWTIMES = [
  { time: '09:45 AM', slot: 'Morning', format: '2D', status: 'available' },
  { time: '11:15 AM', slot: 'Morning', format: 'IMAX 2D', status: 'available' },
  { time: '01:30 PM', slot: 'Afternoon', format: '2D', status: 'filling' },
  { time: '03:15 PM', slot: 'Afternoon', format: 'IMAX 3D', status: 'available' },
  { time: '04:45 PM', slot: 'Afternoon', format: '2D', status: 'available' },
  { time: '06:30 PM', slot: 'Evening', format: 'Dolby Atmos', status: 'filling' },
  { time: '07:45 PM', slot: 'Evening', format: 'IMAX 3D', status: 'filling' },
  { time: '09:15 PM', slot: 'Night', format: '2D', status: 'available' },
  { time: '10:40 PM', slot: 'Night', format: '4DX', status: 'available' },
];

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getShowtimesForVenue(movie, venue, dateKey) {
  const seed = hashString(`${movie.id}-${venue.id}-${dateKey}`);
  const formats = movie.formats && movie.formats.length ? movie.formats : ['2D'];
  return BASE_SHOWTIMES.filter((_, idx) => (seed + idx * 3) % 5 !== 0).map((st, idx) => {
    const chosenFormat = formats[(seed + idx) % formats.length];
    const filling = (seed + idx * 7) % 3 === 0;
    const basePrice = chosenFormat.includes('IMAX') ? 320 : chosenFormat.includes('4DX') ? 380 : 210;
    return {
      ...st,
      id: `${venue.id}-${st.time.replace(/\s+/g, '')}`,
      format: chosenFormat,
      status: filling ? 'filling' : 'available',
      sub: idx % 2 === 0,
      tiers: {
        recliner: basePrice + 310,
        primePlus: basePrice + 140,
        prime: basePrice + 40,
        classic: Math.max(150, basePrice - 40),
      },
    };
  });
}

export function generateDates(count = 7) {
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const base = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    return {
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      day: i === 0 ? 'TODAY' : days[d.getDay()],
      date: String(d.getDate()).padStart(2, '0'),
      month: months[d.getMonth()],
      label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`,
    };
  });
}

export function buildSeatLayout(movieId, venueId, timeId, dateKey, tiers) {
  const seed = hashString(`${movieId}-${venueId}-${timeId}-${dateKey}`);
  const sections = [
    {
      id: 'recliner',
      label: 'RECLINER',
      price: tiers.recliner,
      rows: ['A'],
      left: 3,
      center: 4,
      right: 3,
      recliner: true,
    },
    {
      id: 'primePlus',
      label: 'PRIME PLUS',
      price: tiers.primePlus,
      rows: ['B', 'C', 'D'],
      left: 3,
      center: 8,
      right: 3,
    },
    {
      id: 'prime',
      label: 'PRIME',
      price: tiers.prime,
      rows: ['E', 'F', 'G', 'H'],
      left: 3,
      center: 8,
      right: 3,
    },
    {
      id: 'classic',
      label: 'CLASSIC',
      price: tiers.classic,
      rows: ['I', 'J'],
      left: 3,
      center: 8,
      right: 3,
    },
  ];

  return sections.map((section, sIdx) => ({
    ...section,
    rowItems: section.rows.map((rowLetter, rIdx) => {
      const totalCols = section.left + section.center + section.right;
      const seats = [];
      for (let num = 1; num <= totalCols; num += 1) {
        const seatSeed = hashString(`${seed}-${rowLetter}-${num}-${sIdx}-${rIdx}`);
        const isSold = seatSeed % 5 === 0 || (num >= 5 && num <= 7 && rowLetter === 'D' && seed % 2 === 0);
        const isBestseller = !isSold && (rowLetter === 'D' || rowLetter === 'E' || rowLetter === 'F') && num >= 5 && num <= 10;
        let block = 'left';
        if (num > section.left && num <= section.left + section.center) block = 'center';
        if (num > section.left + section.center) block = 'right';
        seats.push({
          id: `${rowLetter}${num}`,
          row: rowLetter,
          number: num,
          block,
          sectionId: section.id,
          sectionLabel: section.label,
          price: section.price,
          sold: isSold,
          bestseller: isBestseller,
          recliner: Boolean(section.recliner),
        });
      }
      return { row: rowLetter, seats };
    }),
  }));
}

export const SNACKS_MENU = [
  {
    id: 'fb-combo-1',
    name: 'Classic Tub Combo',
    desc: 'Large Salted Popcorn (180g) + 2 Regular Cold Drinks (450ml)',
    category: 'Combos',
    price: 490,
    mrp: 580,
    veg: true,
    bestseller: true,
    accent: '#f59e0b',
    icon: 'popcorn',
  },
  {
    id: 'fb-combo-2',
    name: 'Cheese & Nachos Duo',
    desc: 'Large Cheese Popcorn + Loaded Jalapeño Nachos + 2 Pepsi',
    category: 'Combos',
    price: 620,
    mrp: 720,
    veg: true,
    bestseller: true,
    accent: '#ea580c',
    icon: 'nachos',
  },
  {
    id: 'fb-pop-caramel',
    name: 'Salted Caramel Popcorn (L)',
    desc: 'Crisp gourmet caramelized kernels with sea salt',
    category: 'Popcorn',
    price: 340,
    veg: true,
    bestseller: false,
    accent: '#d97706',
    icon: 'popcorn',
  },
  {
    id: 'fb-pop-cheese',
    name: 'Tub Cheese Popcorn (M)',
    desc: 'Signature tangy cheddar dusted cinema popcorn',
    category: 'Popcorn',
    price: 270,
    veg: true,
    bestseller: false,
    accent: '#eab308',
    icon: 'popcorn',
  },
  {
    id: 'fb-nachos',
    name: 'Crispy Nachos with Salsa & Cheese',
    desc: 'Warm tortilla chips served with double dip duo',
    category: 'Snacks',
    price: 290,
    veg: true,
    bestseller: false,
    accent: '#f97316',
    icon: 'nachos',
  },
  {
    id: 'fb-samosa',
    name: 'Masala Punjabi Samosa (2 pcs)',
    desc: 'Flaky golden crust with mint & tamarind chutney',
    category: 'Snacks',
    price: 180,
    veg: true,
    bestseller: false,
    accent: '#b45309',
    icon: 'snack',
  },
  {
    id: 'fb-chicken-strips',
    name: 'Crispy Peri-Peri Chicken Strips',
    desc: '6 tender spiced strips with garlic herb aioli',
    category: 'Snacks',
    price: 360,
    veg: false,
    bestseller: true,
    accent: '#dc2626',
    icon: 'snack',
  },
  {
    id: 'fb-cold-coffee',
    name: 'Classic Cold Coffee (400ml)',
    desc: 'Chilled espresso blend with whipped vanilla cream',
    category: 'Beverages',
    price: 230,
    veg: true,
    bestseller: false,
    accent: '#78350f',
    icon: 'drink',
  },
  {
    id: 'fb-soda',
    name: 'Chilled Fountain Drink (L)',
    desc: 'Ice-cold cola served in a souvenir theatre cup',
    category: 'Beverages',
    price: 170,
    veg: true,
    bestseller: false,
    accent: '#2563eb',
    icon: 'drink',
  },
];

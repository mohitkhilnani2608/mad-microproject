const KEYS = {
  city: 'bms_clone_city',
  bookings: 'bms_clone_bookings',
  ratings: 'bms_clone_ratings',
  reviews: 'bms_clone_reviews',
  favorites: 'bms_clone_favorites',
  likedGenres: 'showflex_liked_genres',
};

// Security: Auth tokens & sensitive user sessions are NEVER stored in localStorage.
// Web uses HttpOnly + SameSite=Strict cookies via /api/auth; mobile uses Expo SecureStore.
let inMemorySessionUser = null;

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export const storage = {
  getCity: () => read(KEYS.city, 'mumbai'),
  setCity: (cityId) => write(KEYS.city, cityId),
  getUser: () => inMemorySessionUser,
  setUser: (user) => {
    inMemorySessionUser = user;
  },
  getBookings: () => read(KEYS.bookings, []),
  saveBookings: (list) => write(KEYS.bookings, list),
  getRatings: () => read(KEYS.ratings, {}),
  saveRatings: (map) => write(KEYS.ratings, map),
  getReviews: () => read(KEYS.reviews, {}),
  saveReviews: (map) => write(KEYS.reviews, map),
  getFavorites: () => read(KEYS.favorites, []),
  saveFavorites: (list) => write(KEYS.favorites, list),
  getLikedGenres: () => read(KEYS.likedGenres, ['Sci-Fi', 'Action', 'Thriller']),
  saveLikedGenres: (list) => write(KEYS.likedGenres, list),
};

export function formatCurrency(amount) {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function generateBookingId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'BMS';
  for (let i = 0; i < 7; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

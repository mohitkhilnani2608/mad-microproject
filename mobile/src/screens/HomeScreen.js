import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme';
import PosterArt from '../components/PosterArt';
import AdBanner from '../components/AdBanner';

const CHIPS = [
  { id: 'movies', label: 'Movies', icon: 'film-outline' },
  { id: 'stream', label: 'Stream', icon: 'play-circle-outline' },
  { id: 'events', label: 'Events', icon: 'musical-notes-outline' },
  { id: 'sports', label: 'Sports', icon: 'trophy-outline' },
];

export default function HomeScreen({
  city,
  onCycleCity,
  catalog,
  search,
  onSearch,
  onSelectMovie,
  onSelectTab,
  onPromoToast,
}) {
  const q = search.trim().toLowerCase();
  const visible = q
    ? catalog.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.genres.some((g) => g.toLowerCase().includes(q))
      )
    : catalog;

  const movies = visible.filter((m) => m.category === 'movies');
  const premieres = visible.filter((m) => m.premiere);
  const events = visible.filter((m) => ['events', 'sports'].includes(m.category));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 24 }}>
      {/* BMS Mobile Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>It All Starts Here</Text>
          <TouchableOpacity style={styles.cityRow} onPress={onCycleCity}>
            <Ionicons name="location-sharp" size={14} color={COLORS.red} />
            <Text style={styles.cityText}>{city}</Text>
            <Ionicons name="chevron-down" size={14} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
        <View style={styles.logoBadge}>
          <Text style={styles.logoBadgeText}>my</Text>
        </View>
      </View>

      {/* Search bar */}
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={17} color={COLORS.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search movies, events, sports..."
          placeholderTextColor={COLORS.muted}
          value={search}
          onChangeText={onSearch}
        />
        {search ? (
          <TouchableOpacity onPress={() => onSearch('')}>
            <Ionicons name="close-circle" size={17} color={COLORS.muted} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Category Shortcut Row */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
        {CHIPS.map((c) => (
          <TouchableOpacity
            key={c.id}
            style={styles.chip}
            onPress={() => onSelectTab(c.id === 'stream' ? 'movies' : c.id)}
          >
            <View style={styles.chipIcon}>
              <Ionicons name={c.icon} size={20} color={COLORS.red} />
            </View>
            <Text style={styles.chipLabel}>{c.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Featured Hero Banner */}
      <TouchableOpacity
        activeOpacity={0.92}
        style={styles.heroCard}
        onPress={() => movies[0] && onSelectMovie(movies[0])}
      >
        <View style={styles.heroArt}>
          <PosterArt variant="eclipse" />
        </View>
        <View style={styles.heroOverlay}>
          <Text style={styles.heroKicker}>NOW IN IMAX 3D & 4DX</Text>
          <Text style={styles.heroTitle}>Eclipse Horizon</Text>
          <Text style={styles.heroSub}>Flat ₹100 off with code BMSFIRST</Text>
          <View style={styles.heroCta}>
            <Text style={styles.heroCtaText}>Book Tickets</Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Recommended Movies */}
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Recommended Movies</Text>
        <TouchableOpacity onPress={() => onSelectTab('movies')}>
          <Text style={styles.seeAll}>See All ›</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
        {movies.map((m) => (
          <TouchableOpacity key={m.id} style={styles.movieCard} onPress={() => onSelectMovie(m)}>
            <View style={styles.posterFrame}>
              <PosterArt variant={m.artVariant} />
              <View style={styles.ratingBar}>
                <Ionicons name="star" size={12} color={COLORS.red} />
                <Text style={styles.ratingText}>
                  {m.rating.toFixed(1)}/10 <Text style={styles.votesText}>{m.votes}</Text>
                </Text>
              </View>
            </View>
            <Text style={styles.movieTitle} numberOfLines={2}>
              {m.title}
            </Text>
            <Text style={styles.movieGenre} numberOfLines={1}>
              {m.genres.join('/')}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Native Server-Controlled Sponsored Ad Integration */}
      <AdBanner onPress={(code) => onPromoToast(`Promo ${code} copied! Apply at checkout.`)} />

      {/* Premiere Dark Navy Rail */}
      {premieres.length > 0 && (
        <View style={styles.premiereBand}>
          <View style={styles.premiereHead}>
            <View style={styles.playCircle}>
              <Ionicons name="play" size={18} color={COLORS.white} />
            </View>
            <View>
              <Text style={styles.premiereTitle}>PREMIERE</Text>
              <Text style={styles.premiereSub}>Brand new releases every Friday</Text>
            </View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
            {premieres.map((p) => (
              <TouchableOpacity key={p.id} style={styles.movieCard} onPress={() => onSelectMovie(p)}>
                <View style={styles.posterFrame}>
                  <PosterArt variant={p.artVariant} />
                  <View style={styles.premBadge}>
                    <Text style={styles.premBadgeText}>PREMIERE</Text>
                  </View>
                </View>
                <Text style={[styles.movieTitle, { color: '#FFFFFF' }]} numberOfLines={1}>
                  {p.title}
                </Text>
                <Text style={[styles.movieGenre, { color: '#CBD5E1' }]}>Rent ₹{p.rentPrice}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Events & Sports */}
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Live Events & Sports</Text>
        <TouchableOpacity onPress={() => onSelectTab('events')}>
          <Text style={styles.seeAll}>See All ›</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
        {events.map((e) => (
          <TouchableOpacity key={e.id} style={styles.movieCard} onPress={() => onSelectMovie(e)}>
            <View style={styles.posterFrame}>
              <PosterArt variant={e.artVariant} />
              <View style={styles.ratingBar}>
                <Ionicons name="star" size={12} color={COLORS.red} />
                <Text style={styles.ratingText}>{e.rating.toFixed(1)}/10</Text>
              </View>
            </View>
            <Text style={styles.movieTitle} numberOfLines={2}>
              {e.title}
            </Text>
            <Text style={styles.moviePrice}>₹{e.priceFrom} onwards</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 19, fontWeight: '800', color: COLORS.navyDark },
  cityRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  cityText: { fontSize: 12.5, color: COLORS.textSecondary, fontWeight: '600' },
  logoBadge: {
    backgroundColor: COLORS.red,
    borderRadius: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    transform: [{ rotate: '-5deg' }],
  },
  logoBadgeText: { color: '#FFF', fontWeight: '900', fontSize: 15, fontStyle: 'italic' },
  searchWrap: {
    marginHorizontal: 16,
    marginTop: 10,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
  chipsRow: { paddingHorizontal: 16, paddingVertical: 14, gap: 18 },
  chip: { alignItems: 'center', width: 64 },
  chipIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.redSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  chipLabel: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  heroCard: {
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
    height: 184,
    backgroundColor: '#0B1021',
  },
  heroArt: { ...StyleSheet.absoluteFillObject, opacity: 0.9 },
  heroOverlay: {
    flex: 1,
    backgroundColor: 'rgba(8,12,24,0.58)',
    padding: 18,
    justifyContent: 'flex-end',
  },
  heroKicker: { color: '#FDE68A', fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  heroTitle: { color: '#FFF', fontSize: 24, fontWeight: '900', marginTop: 3 },
  heroSub: { color: '#E2E8F0', fontSize: 12.5, marginTop: 2, marginBottom: 10 },
  heroCta: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.red,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 6,
  },
  heroCtaText: { color: '#FFF', fontWeight: '700', fontSize: 12.5 },
  sectionHead: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.navyDark },
  seeAll: { color: COLORS.red, fontSize: 13, fontWeight: '600' },
  movieCard: { width: 132, marginRight: 12 },
  posterFrame: {
    width: 132,
    height: 192,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#1E293B',
  },
  ratingBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.88)',
    paddingHorizontal: 7,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  votesText: { color: '#CBD5E1', fontWeight: '400', fontSize: 10 },
  movieTitle: { fontSize: 13, fontWeight: '700', color: COLORS.navyDark, marginTop: 6 },
  movieGenre: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  moviePrice: { fontSize: 11.5, color: COLORS.red, fontWeight: '700', marginTop: 2 },
  premiereBand: { backgroundColor: COLORS.navy, paddingVertical: 18, marginTop: 8 },
  premiereHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, marginBottom: 12 },
  playCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiereTitle: { color: '#FFF', fontSize: 16, fontWeight: '900', letterSpacing: 1.5 },
  premiereSub: { color: '#CBD5E1', fontSize: 11.5 },
  premBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: COLORS.red,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },
  premBadgeText: { color: '#FFF', fontSize: 9, fontWeight: '800' },
});

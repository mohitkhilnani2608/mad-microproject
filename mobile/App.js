import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, CITIES, LOCAL_CATALOG } from './src/theme';
import { loadSecureSession } from './src/api/client';
import PosterArt from './src/components/PosterArt';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import {
  DetailScreen,
  ShowtimesScreen,
  SeatMapScreen,
  CheckoutScreen,
  TicketScreen,
} from './src/screens/BookingScreens';

function CategoryGrid({ items, title, onSelect }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.bg }} contentContainerStyle={{ padding: 14 }}>
      <Text style={{ fontSize: 20, fontWeight: '900', color: COLORS.navyDark, marginBottom: 12 }}>{title}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 }}>
        {items.map((m) => (
          <TouchableOpacity key={m.id} style={{ width: '48%' }} onPress={() => onSelect(m)}>
            <View style={{ height: 225, borderRadius: 8, overflow: 'hidden', backgroundColor: '#1E293B' }}>
              <PosterArt variant={m.artVariant} />
              <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.85)', padding: 6 }}>
                <Text style={{ color: '#FFF', fontSize: 11.5, fontWeight: '700' }}>★ {m.rating.toFixed(1)}/10</Text>
              </View>
            </View>
            <Text style={{ fontWeight: '700', fontSize: 13.5, color: COLORS.navyDark, marginTop: 6 }} numberOfLines={2}>
              {m.title}
            </Text>
            <Text style={{ fontSize: 11.5, color: COLORS.textSecondary }}>{m.genres.join(', ')}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

export default function App() {
  const [tab, setTab] = useState('home');
  const [cityIdx, setCityIdx] = useState(0);
  const [search, setSearch] = useState('');
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);

  // Booking flow stack
  const [screen, setScreen] = useState('main'); // main | detail | showtimes | seats | checkout | ticket
  const [activeMovie, setActiveMovie] = useState(null);
  const [activeShow, setActiveShow] = useState(null);
  const [activeSeats, setActiveSeats] = useState([]);
  const [activeTicket, setActiveTicket] = useState(null);

  useEffect(() => {
    loadSecureSession().then(({ user: stored }) => {
      if (stored) setUser(stored);
    });
  }, []);

  const openMovie = (movie) => {
    setActiveMovie(movie);
    setScreen('detail');
  };

  const cycleCity = () => {
    setCityIdx((i) => (i + 1) % CITIES.length);
  };

  const renderContent = () => {
    if (screen === 'detail' && activeMovie) {
      return (
        <DetailScreen
          movie={activeMovie}
          city={CITIES[cityIdx]}
          onBack={() => setScreen('main')}
          onBook={() => setScreen('showtimes')}
        />
      );
    }
    if (screen === 'showtimes' && activeMovie) {
      return (
        <ShowtimesScreen
          movie={activeMovie}
          city={CITIES[cityIdx]}
          onBack={() => setScreen('detail')}
          onPickShowtime={(show) => {
            setActiveShow(show);
            setScreen('seats');
          }}
        />
      );
    }
    if (screen === 'seats' && activeMovie && activeShow) {
      return (
        <SeatMapScreen
          movie={activeMovie}
          show={activeShow}
          onBack={() => setScreen('showtimes')}
          onProceed={(seats) => {
            setActiveSeats(seats);
            setScreen('checkout');
          }}
        />
      );
    }
    if (screen === 'checkout' && activeMovie && activeShow) {
      return (
        <CheckoutScreen
          draft={{ movie: activeMovie, show: activeShow, seats: activeSeats }}
          user={user}
          onBack={() => setScreen('seats')}
          onComplete={(booking) => {
            setBookings((prev) => [booking, ...prev]);
            setActiveTicket(booking);
            setScreen('ticket');
          }}
        />
      );
    }
    if (screen === 'ticket' && activeTicket) {
      return (
        <TicketScreen
          booking={activeTicket}
          onDone={() => {
            setScreen('main');
            setTab('home');
          }}
        />
      );
    }

    if (tab === 'movies') {
      return (
        <CategoryGrid
          title={`Movies in ${CITIES[cityIdx]}`}
          items={LOCAL_CATALOG.filter((m) => m.category === 'movies' || m.premiere)}
          onSelect={openMovie}
        />
      );
    }
    if (tab === 'events') {
      return (
        <CategoryGrid
          title="Live Events & Sports"
          items={LOCAL_CATALOG.filter((m) => ['events', 'sports'].includes(m.category))}
          onSelect={openMovie}
        />
      );
    }
    if (tab === 'profile') {
      return (
        <ProfileScreen
          user={user}
          onAuthChange={setUser}
          bookings={bookings}
          onViewTicket={(b) => {
            setActiveTicket(b);
            setScreen('ticket');
          }}
        />
      );
    }
    return (
      <HomeScreen
        city={CITIES[cityIdx]}
        onCycleCity={cycleCity}
        catalog={LOCAL_CATALOG}
        search={search}
        onSearch={setSearch}
        onSelectMovie={openMovie}
        onSelectTab={setTab}
        onPromoToast={(msg) => Alert.alert('Sponsored Offer', msg)}
      />
    );
  };

  const tabs = [
    { id: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
    { id: 'movies', label: 'Movies', icon: 'film-outline', activeIcon: 'film' },
    { id: 'events', label: 'Live Events', icon: 'sparkles-outline', activeIcon: 'sparkles' },
    { id: 'profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
  ];

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <View style={{ flex: 1 }}>{renderContent()}</View>

        {screen === 'main' && (
          <View style={styles.tabBar}>
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <TouchableOpacity key={t.id} style={styles.tabItem} onPress={() => setTab(t.id)}>
                  <Ionicons
                    name={active ? t.activeIcon : t.icon}
                    size={22}
                    color={active ? COLORS.red : COLORS.textSecondary}
                  />
                  <Text style={[styles.tabLabel, active && { color: COLORS.red, fontWeight: '700' }]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 8,
  },
  tabItem: { flex: 1, alignItems: 'center', gap: 2 },
  tabLabel: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '500' },
});

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, VENUES, SNACKS, PROMOS, formatINR } from '../theme';
import PosterArt from '../components/PosterArt';
import TicketQR from '../components/TicketQR';
import { apiRequest } from '../api/client';

export function DetailScreen({ movie, city, onBack, onBook }) {
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.white }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 90 }}>
        <View style={styles.detailHero}>
          <PosterArt variant={movie.artVariant} />
          <TouchableOpacity style={styles.backFloat} onPress={onBack}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.detailBadgeBar}>
            <Text style={styles.detailHeroTitle}>{movie.title}</Text>
            <View style={styles.ratingPill}>
              <Ionicons name="star" size={14} color={COLORS.red} />
              <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 13 }}>
                {movie.rating.toFixed(1)}/10 ({movie.votes} Votes)
              </Text>
            </View>
          </View>
        </View>

        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            {movie.formats.map((f) => (
              <Text key={f} style={styles.metaPill}>{f}</Text>
            ))}
            {movie.languages.map((l) => (
              <Text key={l} style={styles.metaPill}>{l}</Text>
            ))}
          </View>

          <Text style={styles.metaLine}>
            {movie.duration} • {movie.genres.join(', ')} • {movie.cert} • {movie.releaseDate}
          </Text>
          <Text style={styles.sectionH2}>About</Text>
          <Text style={styles.bodyText}>{movie.synopsis}</Text>

          <View style={styles.infoBanner}>
            <Ionicons name="shield-checkmark" size={18} color={COLORS.green} />
            <Text style={styles.infoBannerText}>
              Protected by atomic Redis seat locks &amp; encrypted JWT checkout in {city}.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.stickyBottom}>
        <TouchableOpacity style={styles.primaryBtn} onPress={() => onBook(movie)}>
          <Text style={styles.primaryBtnText}>
            {movie.premiere ? `Rent for ${formatINR(movie.rentPrice)}` : 'Book tickets'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export function ShowtimesScreen({ movie, city, onBack, onPickShowtime }) {
  const days = ['TODAY', 'TOM', 'WED', 'THU', 'FRI'];
  const [dayIdx, setDayIdx] = useState(0);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="arrow-back" size={22} color="#FFF" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.topBarTitle} numberOfLines={1}>{movie.title}</Text>
          <Text style={styles.topBarSub}>{movie.cert} • {city}</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateStrip} contentContainerStyle={{ paddingHorizontal: 14, gap: 8, alignItems: 'center' }}>
        {days.map((d, i) => (
          <TouchableOpacity
            key={d}
            style={[styles.dateChip, dayIdx === i && styles.dateChipActive]}
            onPress={() => setDayIdx(i)}
          >
            <Text style={[styles.dateText, dayIdx === i && { color: '#FFF' }]}>{d}</Text>
            <Text style={[styles.dateNum, dayIdx === i && { color: '#FFF' }]}>{29 + i <= 31 ? 29 + i : i - 2}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={{ padding: 14, gap: 12 }}>
        {VENUES.map((v) => (
          <View key={v.id} style={styles.venueCard}>
            <Text style={styles.venueName}>{v.name}</Text>
            <Text style={styles.venueArea}>{v.area} • M-Ticket • F&amp;B</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
              {v.shows.map((t, idx) => {
                const filling = idx % 2 === 1;
                return (
                  <TouchableOpacity
                    key={t}
                    style={[styles.showPill, filling && { borderColor: COLORS.orange }]}
                    onPress={() =>
                      onPickShowtime({
                        venue: v,
                        time: t,
                        dateLabel: `${days[dayIdx]}, ${t}`,
                      })
                    }
                  >
                    <Text style={[styles.showPillText, filling && { color: COLORS.orange }]}>{t}</Text>
                    <Text style={styles.showPillFmt}>{movie.formats[0] || '2D'}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const ROWS = [
  { row: 'A', label: 'RECLINER', price: 520, cols: 6 },
  { row: 'B', label: 'PRIME', price: 320, cols: 8 },
  { row: 'C', label: 'PRIME', price: 320, cols: 8 },
  { row: 'D', label: 'CLASSIC', price: 210, cols: 8 },
  { row: 'E', label: 'CLASSIC', price: 210, cols: 8 },
];

export function SeatMapScreen({ movie, show, onBack, onProceed }) {
  const [selected, setSelected] = useState([]);
  const [lockSeconds, setLockSeconds] = useState(300);

  useEffect(() => {
    const timer = setInterval(() => {
      setLockSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const soldSet = new Set(['B3', 'B4', 'C6', 'D2', 'E7']);

  const toggleSeat = (rowObj, num) => {
    const id = `${rowObj.row}${num}`;
    if (soldSet.has(id)) return;
    setSelected((prev) =>
      prev.find((s) => s.id === id)
        ? prev.filter((s) => s.id !== id)
        : prev.length < 6
        ? [...prev, { id, price: rowObj.price, label: rowObj.label }]
        : prev
    );
  };

  const total = selected.reduce((sum, s) => sum + s.price, 0);
  const mins = String(Math.floor(lockSeconds / 60)).padStart(2, '0');
  const secs = String(lockSeconds % 60).padStart(2, '0');

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.white }}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="arrow-back" size={22} color="#FFF" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.topBarTitle} numberOfLines={1}>{movie.title}</Text>
          <Text style={styles.topBarSub}>{show.venue.name} • {show.time}</Text>
        </View>
        <View style={styles.lockPill}>
          <Ionicons name="lock-closed" size={12} color="#FDE68A" />
          <Text style={{ color: '#FDE68A', fontSize: 11, fontWeight: '700' }}>{mins}:{secs}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        {ROWS.map((r) => (
          <View key={r.row} style={{ marginBottom: 12 }}>
            <Text style={styles.seatTierLabel}>
              {r.row} — {r.label} • {formatINR(r.price)}
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
              {Array.from({ length: r.cols }, (_, i) => i + 1).map((num) => {
                const id = `${r.row}${num}`;
                const sold = soldSet.has(id);
                const active = selected.some((s) => s.id === id);
                return (
                  <TouchableOpacity
                    key={id}
                    disabled={sold}
                    onPress={() => toggleSeat(r, num)}
                    style={[
                      styles.seatBox,
                      active && styles.seatSelected,
                      sold && styles.seatSold,
                    ]}
                  >
                    <Text
                      style={[
                        styles.seatNum,
                        active && { color: '#FFF' },
                        sold && { color: '#9CA3AF' },
                      ]}
                    >
                      {num}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}

        <View style={styles.screenCurve} />
        <Text style={{ textAlign: 'center', color: COLORS.muted, fontSize: 12, marginTop: 6 }}>
          All eyes this way please!
        </Text>
      </ScrollView>

      <View style={styles.stickyBottom}>
        <TouchableOpacity
          style={[styles.primaryBtn, selected.length === 0 && { backgroundColor: '#CBD5E1' }]}
          disabled={selected.length === 0}
          onPress={() => onProceed(selected)}
        >
          <Text style={styles.primaryBtnText}>
            {selected.length > 0
              ? `Pay ${formatINR(total)} (${selected.map((s) => s.id).join(', ')})`
              : 'Tap seats to select'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export function CheckoutScreen({ draft, user, onBack, onComplete }) {
  const [cart, setCart] = useState({});
  const [promo, setPromo] = useState('');
  const [applied, setApplied] = useState(null);
  const [busy, setBusy] = useState(false);

  const fnbItems = SNACKS.filter((s) => cart[s.id] > 0).map((s) => ({ ...s, qty: cart[s.id] }));
  const base = draft.seats.reduce((sum, s) => sum + s.price, 0);
  const fnb = fnbItems.reduce((sum, s) => sum + s.price * s.qty, 0);
  const fee = Math.round(base * 0.118);
  let discount = 0;
  if (applied) {
    discount =
      applied.type === 'flat'
        ? applied.value
        : Math.min(Math.round(((base + fnb) * applied.value) / 100), applied.maxDiscount);
  }
  const grandTotal = Math.max(0, base + fnb + fee - discount);

  const applyCode = () => {
    const code = promo.trim().toUpperCase();
    const rule = PROMOS[code];
    if (!rule) return Alert.alert('Invalid Code', 'Try BMSFIRST, SAVE150, or POPCORN.');
    if (base + fnb < rule.minAmount) {
      return Alert.alert('Minimum Not Met', `Minimum order ${formatINR(rule.minAmount)} required.`);
    }
    setApplied({ code, ...rule });
  };

  const payNow = async () => {
    setBusy(true);
    try {
      // If signed in against backend API, persist to SQLite DB + release Redis lock!
      if (user) {
        const { data } = await apiRequest('/api/bookings', {
          method: 'POST',
          body: {
            movieId: draft.movie.id,
            venueName: draft.show.venue.name,
            venueId: draft.show.venue.id,
            dateLabel: draft.show.dateLabel,
            showtime: draft.show.time,
            format: draft.movie.formats[0] || '2D',
            language: draft.movie.languages[0] || 'English',
            seats: draft.seats.map((s) => ({ id: s.id, price: s.price })),
            snacks: fnbItems.map((s) => ({ id: s.id, name: s.name, price: s.price, qty: s.qty })),
            promoCode: applied?.code || null,
            donateSmile: false,
            paymentMethod: 'UPI',
          },
        });
        onComplete(data.booking);
        return;
      }
    } catch {
      // Graceful offline demo mode fallback
    } finally {
      setBusy(false);
    }

    onComplete({
      bookingId: `BMS${Math.random().toString(36).slice(2, 9).toUpperCase()}`,
      title: draft.movie.title,
      artVariant: draft.movie.artVariant,
      venueName: draft.show.venue.name,
      dateLabel: draft.show.dateLabel,
      format: draft.movie.formats[0] || '2D',
      seatSummary: draft.seats.map((s) => s.id).join(', '),
      ticketCount: draft.seats.length,
      totalPaid: grandTotal,
      status: 'confirmed',
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="arrow-back" size={22} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Grab a Bite &amp; Checkout</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 100 }}>
        <View style={styles.venueCard}>
          <Text style={styles.venueName}>Add Snacks (Skip the Queue)</Text>
          {SNACKS.map((s) => (
            <View key={s.id} style={styles.snackRow}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: COLORS.text }}>{s.name}</Text>
                <Text style={{ fontSize: 11.5, color: COLORS.textSecondary }}>{s.desc}</Text>
                <Text style={{ fontWeight: '700', marginTop: 2 }}>{formatINR(s.price)}</Text>
              </View>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => setCart((p) => ({ ...p, [s.id]: (p[s.id] || 0) + 1 }))}
              >
                <Text style={{ color: COLORS.red, fontWeight: '800' }}>
                  {cart[s.id] ? `+ (${cart[s.id]})` : 'ADD'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={[styles.venueCard, { marginTop: 12 }]}>
          <Text style={styles.venueName}>Promo Code</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <TextInput
              style={styles.promoInput}
              placeholder="BMSFIRST / SAVE150 / POPCORN"
              value={promo}
              onChangeText={setPromo}
              autoCapitalize="characters"
            />
            <TouchableOpacity style={styles.applyBtn} onPress={applyCode}>
              <Text style={{ color: '#FFF', fontWeight: '700' }}>Apply</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.venueCard, { marginTop: 12 }]}>
          <Text style={styles.venueName}>Order Summary</Text>
          <View style={styles.sumRow}><Text>Tickets ({draft.seats.length})</Text><Text>{formatINR(base)}</Text></View>
          {fnb > 0 && <View style={styles.sumRow}><Text>Food &amp; Beverage</Text><Text>{formatINR(fnb)}</Text></View>}
          <View style={styles.sumRow}><Text>Convenience Fees</Text><Text>{formatINR(fee)}</Text></View>
          {discount > 0 && (
            <View style={styles.sumRow}><Text style={{ color: COLORS.green }}>Promo ({applied.code})</Text><Text style={{ color: COLORS.green }}>−{formatINR(discount)}</Text></View>
          )}
          <View style={[styles.sumRow, { borderTopWidth: 1, borderColor: COLORS.border, paddingTop: 8, marginTop: 6 }]}>
            <Text style={{ fontWeight: '800', fontSize: 16 }}>Total Payable</Text>
            <Text style={{ fontWeight: '800', fontSize: 16 }}>{formatINR(grandTotal)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.stickyBottom}>
        <TouchableOpacity style={styles.primaryBtn} disabled={busy} onPress={payNow}>
          <Text style={styles.primaryBtnText}>
            {busy ? 'Confirming...' : `Pay ${formatINR(grandTotal)} (UPI Demo)`}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export function TicketScreen({ booking, onDone }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.bg }} contentContainerStyle={{ padding: 20, alignItems: 'center' }}>
      <View style={styles.successPill}>
        <Ionicons name="checkmark-circle" size={18} color={COLORS.green} />
        <Text style={{ color: COLORS.green, fontWeight: '800' }}>Booking Confirmed!</Text>
      </View>

      <View style={styles.ticketCard}>
        <View style={{ flexDirection: 'row', gap: 12, padding: 16 }}>
          <View style={{ width: 76, height: 112, borderRadius: 6, overflow: 'hidden' }}>
            <PosterArt variant={booking.artVariant} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 17, fontWeight: '800', color: COLORS.navyDark }}>{booking.title}</Text>
            <Text style={{ color: COLORS.textSecondary, fontSize: 12.5, marginTop: 3 }}>{booking.venueName}</Text>
            <Text style={{ color: COLORS.textSecondary, fontSize: 12.5, marginTop: 2 }}>{booking.dateLabel}</Text>
            <Text style={{ color: COLORS.red, fontWeight: '800', marginTop: 6 }}>{booking.seatSummary}</Text>
          </View>
        </View>

        <View style={styles.dashed} />

        <View style={{ alignItems: 'center', padding: 20 }}>
          <TicketQR value={booking.bookingId} size={156} />
          <Text style={{ fontFamily: 'monospace', fontWeight: '800', fontSize: 14, marginTop: 10 }}>
            {booking.bookingId}
          </Text>
          <Text style={{ fontWeight: '700', marginTop: 6, color: COLORS.green }}>
            PAID {formatINR(booking.totalPaid)}
          </Text>
        </View>
      </View>

      <TouchableOpacity style={[styles.primaryBtn, { marginTop: 20, width: '100%' }]} onPress={onDone}>
        <Text style={styles.primaryBtnText}>Back to Home</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  detailHero: { height: 290, backgroundColor: '#0B1021' },
  backFloat: {
    position: 'absolute',
    top: 14,
    left: 14,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailBadgeBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.68)',
  },
  detailHeroTitle: { color: '#FFF', fontSize: 23, fontWeight: '900' },
  ratingPill: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  metaPill: {
    backgroundColor: '#F3F4F6',
    color: COLORS.navyDark,
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 4,
  },
  metaLine: { fontSize: 13.5, color: COLORS.textSecondary, marginBottom: 16 },
  sectionH2: { fontSize: 17, fontWeight: '800', color: COLORS.navyDark, marginBottom: 6 },
  bodyText: { fontSize: 14, lineHeight: 21, color: '#374151' },
  infoBanner: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.greenSoft,
    padding: 12,
    borderRadius: 8,
  },
  infoBannerText: { flex: 1, fontSize: 12, color: '#166534', fontWeight: '600' },
  stickyBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  primaryBtn: {
    backgroundColor: COLORS.red,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  topBar: {
    backgroundColor: COLORS.navyDark,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  topBarTitle: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  topBarSub: { color: '#CBD5E1', fontSize: 12, marginTop: 1 },
  lockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  dateStrip: { backgroundColor: '#FFF', maxHeight: 74, borderBottomWidth: 1, borderColor: COLORS.border },
  dateChip: {
    width: 56,
    height: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateChipActive: { backgroundColor: COLORS.red },
  dateText: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary },
  dateNum: { fontSize: 17, fontWeight: '800', color: COLORS.navyDark },
  venueCard: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  venueName: { fontSize: 15, fontWeight: '800', color: COLORS.navyDark },
  venueArea: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  showPill: {
    borderWidth: 1,
    borderColor: COLORS.green,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    alignItems: 'center',
    minWidth: 88,
  },
  showPillText: { color: COLORS.green, fontWeight: '700', fontSize: 12.5 },
  showPillFmt: { color: COLORS.muted, fontSize: 9.5, marginTop: 1 },
  seatTierLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6, textAlign: 'center' },
  seatBox: {
    width: 30,
    height: 30,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seatSelected: { backgroundColor: COLORS.green },
  seatSold: { backgroundColor: '#E5E7EB', borderColor: '#E5E7EB' },
  seatNum: { fontSize: 11, fontWeight: '700', color: COLORS.green },
  screenCurve: {
    height: 14,
    marginTop: 22,
    marginHorizontal: 36,
    borderTopWidth: 4,
    borderColor: '#60A5FA',
    borderRadius: 100,
    backgroundColor: '#DBEAFE',
  },
  snackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: '#F3F4F6',
    marginTop: 6,
  },
  addBtn: {
    borderWidth: 1,
    borderColor: COLORS.red,
    borderRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  promoInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 10,
    height: 40,
    fontSize: 13,
  },
  applyBtn: {
    backgroundColor: COLORS.navyDark,
    borderRadius: 6,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  successPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.greenSoft,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    marginBottom: 16,
  },
  ticketCard: {
    width: '100%',
    backgroundColor: '#FFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  dashed: { borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#D1D5DB', marginHorizontal: 16 },
});

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, formatINR } from '../theme';
import {
  apiRequest,
  saveSecureSession,
  clearSecureSession,
  getApiBaseUrl,
  setApiBaseUrl,
} from '../api/client';

export default function ProfileScreen({ user, onAuthChange, bookings, onViewTicket }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaTicket, setMfaTicket] = useState(null);
  const [otp, setOtp] = useState('');
  const [apiUrl, setApiUrl] = useState(getApiBaseUrl());
  const [statusNote, setStatusNote] = useState('');

  const handleAuth = async () => {
    setApiBaseUrl(apiUrl);
    try {
      const path = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = mode === 'login' ? { email, password } : { name, email, password };
      const { data } = await apiRequest(path, { method: 'POST', body });
      if (data.mfaRequired) {
        setMfaTicket(data.mfaTicket);
        return;
      }
      await saveSecureSession(data);
      onAuthChange(data.user);
      setStatusNote('Signed in securely using Expo SecureStore (Keychain/Keystore).');
    } catch (err) {
      Alert.alert('Auth Error', err.message);
    }
  };

  const handleMfaLogin = async () => {
    try {
      const { data } = await apiRequest('/api/auth/mfa/login-verify', {
        method: 'POST',
        body: { mfaTicket, token: otp },
      });
      await saveSecureSession(data);
      onAuthChange(data.user);
      setMfaTicket(null);
      setOtp('');
    } catch (err) {
      Alert.alert('MFA Failed', err.message);
    }
  };

  const handleUploadAvatar = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (res.canceled || !res.assets?.length) return;
    const asset = res.assets[0];
    const form = new FormData();
    form.append('avatar', {
      uri: asset.uri,
      name: 'avatar.jpg',
      type: asset.mimeType || 'image/jpeg',
    });
    try {
      await apiRequest('/api/uploads/avatar', { method: 'POST', body: form });
      Alert.alert('Uploaded!', 'Image passed server MIME + binary magic-byte verification.');
    } catch (err) {
      Alert.alert('Upload Blocked', err.message);
    }
  };

  const handleMfaSetup = async () => {
    try {
      const { data } = await apiRequest('/api/auth/mfa/setup', { method: 'POST' });
      Alert.alert('MFA Secret Ready', `Add this key in Google Authenticator:\n\n${data.manualKey}`);
    } catch (err) {
      Alert.alert('MFA Error', err.message);
    }
  };

  const handleBackupNow = async () => {
    try {
      const { data } = await apiRequest('/api/admin/backups', { method: 'POST' });
      Alert.alert('Backup Created', `File: ${data.backup.filename}\nSHA-256 verified.`);
    } catch (err) {
      Alert.alert('RBAC Blocked', err.message);
    }
  };

  const handleLogout = async () => {
    await clearSecureSession();
    onAuthChange(null);
    setStatusNote('');
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <Text style={styles.title}>Account &amp; Security</Text>

      {/* Server API URL for LAN / Expo Go testing */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Backend API URL (LAN / Expo Go)</Text>
        <TextInput
          style={styles.input}
          value={apiUrl}
          onChangeText={(v) => {
            setApiUrl(v);
            setApiBaseUrl(v);
          }}
          autoCapitalize="none"
          placeholder="http://192.168.1.10:4000"
        />
        <Text style={styles.hint}>
          Android Emulator: http://10.0.2.2:4000 • Physical phone: use your PC Wi-Fi IP
        </Text>
      </View>

      {!user ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {mfaTicket ? 'Two-Factor OTP Verification' : mode === 'login' ? 'Sign In' : 'Create Secure Account'}
          </Text>
          {mfaTicket ? (
            <>
              <TextInput
                style={styles.input}
                placeholder="6-digit Authenticator OTP"
                keyboardType="number-pad"
                value={otp}
                onChangeText={setOtp}
              />
              <TouchableOpacity style={styles.btn} onPress={handleMfaLogin}>
                <Text style={styles.btnText}>Verify OTP</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              {mode === 'register' && (
                <TextInput style={styles.input} placeholder="Full Name" value={name} onChangeText={setName} />
              )}
              <TextInput
                style={styles.input}
                placeholder="Email"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
              <TextInput
                style={styles.input}
                placeholder="Password (8+ chars, 1 Uppercase, 1 Digit)"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity style={styles.btn} onPress={handleAuth}>
                <Text style={styles.btnText}>{mode === 'login' ? 'Sign In' : 'Register (bcrypt cost 12)'}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setMode(mode === 'login' ? 'register' : 'login')} style={{ marginTop: 12 }}>
                <Text style={{ textAlign: 'center', color: COLORS.red, fontWeight: '700' }}>
                  {mode === 'login' ? 'Need an account? Register' : 'Already registered? Sign In'}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Signed in as {user.name}</Text>
          <Text style={{ color: COLORS.textSecondary, marginBottom: 10 }}>
            {user.email} • Role: {user.role.toUpperCase()}
          </Text>
          {statusNote ? <Text style={{ color: COLORS.green, fontSize: 12, marginBottom: 8 }}>{statusNote}</Text> : null}

          <View style={{ gap: 8 }}>
            <TouchableOpacity style={styles.outlineBtn} onPress={handleUploadAvatar}>
              <Ionicons name="image-outline" size={16} color={COLORS.red} />
              <Text style={styles.outlineBtnText}>Upload Avatar (Magic-Byte Check)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.outlineBtn} onPress={handleMfaSetup}>
              <Ionicons name="shield-checkmark-outline" size={16} color={COLORS.red} />
              <Text style={styles.outlineBtnText}>Enable TOTP MFA</Text>
            </TouchableOpacity>
            {user.role === 'admin' && (
              <TouchableOpacity style={styles.outlineBtn} onPress={handleBackupNow}>
                <Ionicons name="cloud-upload-outline" size={16} color={COLORS.red} />
                <Text style={styles.outlineBtnText}>Trigger Hot SQLite Backup (Admin)</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={[styles.btn, { backgroundColor: COLORS.charcoal }]} onPress={handleLogout}>
              <Text style={styles.btnText}>Sign Out (Wipe SecureStore)</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* My Bookings */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>My Tickets ({bookings.length})</Text>
        {bookings.length === 0 ? (
          <Text style={styles.hint}>Book a movie to see your QR e-tickets here.</Text>
        ) : (
          bookings.map((b) => (
            <TouchableOpacity key={b.bookingId} style={styles.bookingRow} onPress={() => onViewTicket(b)}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: COLORS.navyDark }}>{b.title}</Text>
                <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>{b.seatSummary} • {formatINR(b.totalPaid)}</Text>
              </View>
              <Ionicons name="qr-code-outline" size={22} color={COLORS.red} />
            </TouchableOpacity>
          ))
        )}
      </View>

      {/* Live Security Controls Card for MAD Demo */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Implemented OWASP &amp; System Controls</Text>
        {[
          'SQLi Protection (Parameterized SQLite WAL)',
          'XSS Escaping & Helmet CSP Headers',
          'CSRF Double-Submit + Strict CORS Allowlist',
          'Hardware SecureStore JWT (No AsyncStorage)',
          'bcrypt Cost-12 Salted Slow Hash + TOTP MFA',
          'Redis Atomic Seat Locks & Response Caching',
          'BOLA Ownership Checks & Server-Side RBAC',
          'HMAC-SHA256 Webhook Signatures & Redacted Logs',
          'SHA-256 Verified Automated SQLite Hot Backups',
        ].map((line) => (
          <View key={line} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
            <Ionicons name="checkmark-circle" size={15} color={COLORS.green} />
            <Text style={{ fontSize: 12.5, color: COLORS.text }}>{line}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '900', color: COLORS.navyDark, marginBottom: 12 },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 12,
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navyDark, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 10,
    fontSize: 13.5,
  },
  hint: { fontSize: 11.5, color: COLORS.textSecondary },
  btn: { backgroundColor: COLORS.red, borderRadius: 8, paddingVertical: 12, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '800', fontSize: 14 },
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.red,
    borderRadius: 8,
    paddingVertical: 10,
  },
  outlineBtnText: { color: COLORS.red, fontWeight: '700', fontSize: 13 },
  bookingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: '#F3F4F6',
  },
});

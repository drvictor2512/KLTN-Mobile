import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import type { GuestSigningAuthorization, OtpChallenge, Signer } from './types';
import { validGuestAuthorization } from './guest-api';

const key = 'contracthub.guest-signing.authorization';
async function readStored() {
  try {
    const raw = Platform.OS === 'web' ? (typeof window !== 'undefined' ? window.sessionStorage.getItem(key) : null) : await SecureStore.getItemAsync(key);
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (validGuestAuthorization(value)) return value;
  } catch { /* The current flow remains usable without storage. */ }
  return null;
}
async function store(value: GuestSigningAuthorization | null) {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        if (value) window.sessionStorage.setItem(key, JSON.stringify(value)); else window.sessionStorage.removeItem(key);
      }
    } else if (value) await SecureStore.setItemAsync(key, JSON.stringify(value)); else await SecureStore.deleteItemAsync(key);
  } catch { /* Keep the short-lived authorization in memory if storage is unavailable. */ }
}
interface GuestSession {
  loading: boolean; invitation: string; challenge: OtpChallenge | null;
  authorization: GuestSigningAuthorization | null; result: Signer | null;
  begin: (token: string, challenge: OtpChallenge) => void;
  authorize: (value: GuestSigningAuthorization) => void;
  complete: (value: Signer) => void; clear: () => void;
  clearAuthorization: () => void;
}
const Context = createContext<GuestSession | null>(null);
export function GuestSigningProvider({ children }: PropsWithChildren) {
  const [loading, setLoading] = useState(true);
  const [invitation, setInvitation] = useState('');
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [authorization, setAuthorization] = useState<GuestSigningAuthorization | null>(null);
  const [result, setResult] = useState<Signer | null>(null);
  const revision = useRef(0);
  const writes = useRef(Promise.resolve());
  const persist = (value: GuestSigningAuthorization | null) => { writes.current = writes.current.then(() => store(value)); };
  useEffect(() => {
    let active = true;
    const initialRevision = revision.current;
    void readStored().then(value => {
      if (!active) return;
      if (revision.current === initialRevision) { setAuthorization(value); if (!value) persist(null); }
      setLoading(false);
    });
    return () => { active = false; };
  }, []);
  const clearAuthorization = () => { revision.current++; setAuthorization(null); persist(null); };
  const clear = () => { clearAuthorization(); setInvitation(''); setChallenge(null); setResult(null); };
  return <Context.Provider value={{ loading, invitation, challenge, authorization, result, clear, clearAuthorization,
    begin: (token, next) => { clearAuthorization(); setInvitation(token); setChallenge(next); setResult(null); },
    authorize: value => { revision.current++; setAuthorization(value); setChallenge(null); persist(value); },
    complete: value => { clearAuthorization(); setInvitation(''); setChallenge(null); setResult(value); },
  }}>{children}</Context.Provider>;
}
export function useGuestSigning() {
  const context = useContext(Context);
  if (!context) throw new Error('Guest signing session is unavailable.');
  return context;
}

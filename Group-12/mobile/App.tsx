import { AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold, useFonts } from '@expo-google-fonts/atkinson-hyperlegible';
import type { Session } from '@supabase/supabase-js';
import * as Speech from 'expo-speech';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Pressable, StyleSheet, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { api } from './src/api';
import { canLock, savedSession, supabase, unlock } from './src/auth';
import { clearCache } from './src/db';
import {
  clearDisplay, defaultDisplay, loadDisplay, pickDisplay, saveDisplay, ThemeContext, useTheme, type Display,
} from './src/display';
import { cancelAllReminders } from './src/notifications';
import { Assistant } from './src/screens/Assistant';
import { Login } from './src/screens/Login';
import { Settings } from './src/screens/Settings';
import { Today } from './src/screens/Today';
import { WebScreen } from './src/screens/WebScreen';
import { getTheme } from './src/theme';
import { Button, Heading, Words } from './src/ui';

const RELOCK_AFTER_MS = 60_000;
const TABS = { today: 'Today', medicines: 'Medicines', assistant: 'Assistant', settings: 'Settings' } as const;
type Tab = keyof typeof TABS;

function LockScreen({ onUnlock, onSignOut }: { onUnlock: () => void; onSignOut: () => void }) {
  const { colors, space } = useTheme();
  const [failed, setFailed] = useState(false);
  const asking = useRef(false);

  const ask = useCallback(async () => {
    if (asking.current) return;
    asking.current = true;
    setFailed(false);
    const ok = await unlock().catch(() => false);
    asking.current = false;
    if (ok) onUnlock();
    else setFailed(true);
  }, [onUnlock]);

  // Android can only show the prompt while the app is in front.
  useEffect(() => {
    if (AppState.currentState === 'active') ask();
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') ask();
      listener.remove();
    });
    return () => listener.remove();
    // Ask once when the lock screen appears; after that the button asks again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View
      accessibilityViewIsModal
      style={[StyleSheet.absoluteFill, { justifyContent: 'center', padding: space[4], gap: space[4], backgroundColor: colors.bg }]}
    >
      <Heading>MedSathi is locked</Heading>
      <Words accessibilityLiveRegion="polite">
        {failed ? 'Not unlocked. Try again.' : 'Use your fingerprint or your phone’s screen lock.'}
      </Words>
      <Button primary label="Unlock" onPress={ask} />
      <Button label="Sign out" onPress={onSignOut} />
    </View>
  );
}

function TabBar({ tab, onSelect }: { tab: Tab; onSelect: (next: Tab) => void }) {
  const { colors, touch, space } = useTheme();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, borderTopColor: colors.line }}>
      {(Object.keys(TABS) as Tab[]).map((key) => {
        const current = key === tab;
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityLabel={TABS[key]}
            accessibilityState={{ selected: current }}
            onPress={() => onSelect(key)}
            style={{
              // Wraps to a second row when large text leaves no room for four across.
              flexGrow: 1,
              minHeight: touch.main,
              justifyContent: 'center',
              alignItems: 'center',
              paddingVertical: space[2],
              paddingHorizontal: space[2],
              borderTopWidth: 4,
              borderTopColor: current ? colors.accent : 'transparent',
              backgroundColor: current ? colors.tint : 'transparent',
            }}
          >
            <Words bold={current}>{TABS[key]}</Words>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold });
  const [session, setSession] = useState<Session | null>(null);
  const [booted, setBooted] = useState(false);
  const [locked, setLocked] = useState(false);
  // Stays true after the first unlock, so re-locking covers the screens without reloading them.
  const [opened, setOpened] = useState(false);
  const [tab, setTab] = useState<Tab>('today');
  const [display, setDisplay] = useState<Display>(defaultDisplay);
  const [settingsError, setSettingsError] = useState('');
  // Bumped after the assistant saves, so the Medicines page reloads with the new times.
  const [webVersion, setWebVersion] = useState(0);
  const edits = useRef(0);
  const saving = useRef<Promise<unknown>>(Promise.resolve());
  const lockedRef = useRef(locked);
  lockedRef.current = locked;
  const signedIn = useRef(false);
  signedIn.current = session !== null;
  const userId = session?.user.id;
  const systemScheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const theme = getTheme(display.theme, display.high_contrast, display.text_scale, systemScheme);

  useEffect(() => {
    let listener: { unsubscribe: () => void } | undefined;
    let gone = false;
    (async () => {
      const [stored, saved] = await Promise.all([loadDisplay(), savedSession()]);
      // Only a saved sign-in needs unlocking. Typing the password just now already proved who it is.
      const mustLock = !!saved && (await canLock().catch(() => true));
      if (gone) return;
      setDisplay(stored);
      setSession(saved);
      setLocked(mustLock);
      setOpened(!mustLock);
      setBooted(true);
      listener = supabase.auth.onAuthStateChange((event, next) => {
        // The first event is empty when an expired token cannot be refreshed offline. A sign-in that
        // is really over arrives as SIGNED_OUT.
        if (event === 'INITIAL_SESSION' && !next) return;
        setSession(next);
        if (event === 'SIGNED_OUT') {
          setLocked(false);
          setOpened(true);
          setTab('today');
          setSettingsError('');
          setDisplay(defaultDisplay);
          clearDisplay();
          clearCache();
          cancelAllReminders().catch(() => {});
        }
      }).data.subscription;
    })();
    return () => {
      gone = true;
      listener?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let leftAt: number | null = null;
    const listener = AppState.addEventListener('change', async (state) => {
      if (state === 'background') {
        // The PIN fallback can background the app, so ignore this while already locked.
        if (!lockedRef.current) leftAt = Date.now();
      } else if (state === 'active' && leftAt !== null) {
        const away = Date.now() - leftAt;
        leftAt = null;
        if (away > RELOCK_AFTER_MS && signedIn.current && (await canLock().catch(() => true))) setLocked(true);
      }
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!userId) return;
    const before = edits.current;
    // If this fails, the settings saved on the phone stay in use.
    api<Display>('/me').then((profile) => {
      if (edits.current !== before) return;
      const next = pickDisplay(profile);
      setDisplay(next);
      saveDisplay(next);
    }, () => {});
  }, [userId]);

  function say(words: string, voiceOn = display.voice_mode) {
    Speech.stop();
    if (voiceOn) Speech.speak(words);
  }

  // Applies at once, then saves. Saves run in order so the last tap wins on the server too.
  function changeDisplay(change: Partial<Display>, spoken: string) {
    const previous = display;
    const next = { ...display, ...change };
    edits.current += 1;
    setDisplay(next);
    saveDisplay(next);
    setSettingsError('');
    say(spoken, next.voice_mode || change.voice_mode === false);
    saving.current = saving.current.then(() =>
      api('/me', 'PATCH', change).catch((err: Error) => {
        setDisplay((current) => {
          const reverted = { ...current };
          for (const key of Object.keys(change) as (keyof Display)[]) {
            if (current[key] === change[key]) Object.assign(reverted, { [key]: previous[key] });
          }
          saveDisplay(reverted);
          return reverted;
        });
        setSettingsError(`Setting not saved. ${err.message}`);
      }),
    );
  }

  // Local scope: signing out the phone must not sign out the caregiver's or web sessions.
  const signOut = () => { Speech.stop(); supabase.auth.signOut({ scope: 'local' }); };

  const dark = display.high_contrast || (display.theme === 'system' ? systemScheme : display.theme) === 'dark';

  if (!booted || (!fontsLoaded && !fontError)) return null;

  return (
    <SafeAreaProvider>
      <ThemeContext.Provider value={theme}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bg }}>
          {!session ? (
            <Login />
          ) : (
            <View style={{ flex: 1 }}>
              {opened && (
                <View style={{ flex: 1 }} importantForAccessibility={locked ? 'no-hide-descendants' : 'auto'}>
                  {/* Stays mounted on every tab, so doses keep uploading and reminders stay current. */}
                  <View style={{ flex: 1, display: tab === 'today' ? 'flex' : 'none' }}>
                    <Today key={session.user.id} userId={session.user.id} visible={tab === 'today'} voiceOn={display.voice_mode} />
                  </View>
                  <View style={{ flex: 1, display: tab === 'medicines' ? 'flex' : 'none' }}>
                    <WebScreen
                      key={`${session.user.id} ${webVersion}`}
                      auth={{
                        token: session.access_token,
                        user: { id: session.user.id, email: session.user.email ?? '' },
                        display: {
                          theme: display.theme === 'system' ? systemScheme : display.theme,
                          high_contrast: display.high_contrast,
                          text_scale: display.text_scale,
                        },
                      }}
                    />
                  </View>
                  {/* Stays mounted, so a plan in progress survives a change of tab. */}
                  <View style={{ flex: 1, display: tab === 'assistant' ? 'flex' : 'none' }}>
                    <Assistant
                      key={session.user.id}
                      active={tab === 'assistant' && !locked}
                      voiceOn={display.voice_mode}
                      onSaved={() => setWebVersion((v) => v + 1)}
                      onOpenSource={(url) => { Linking.openURL(url).catch(() => {}); }}
                    />
                  </View>
                  {tab === 'settings' && (
                    <Settings
                      display={display}
                      onChange={changeDisplay}
                      error={settingsError}
                      email={session.user.email ?? ''}
                      onSignOut={signOut}
                    />
                  )}
                  <TabBar tab={tab} onSelect={(next) => { setTab(next); say(TABS[next]); }} />
                </View>
              )}
              {locked && (
                <LockScreen onUnlock={() => { setLocked(false); setOpened(true); }} onSignOut={signOut} />
              )}
            </View>
          )}
        </SafeAreaView>
      </ThemeContext.Provider>
    </SafeAreaProvider>
  );
}

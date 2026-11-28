import { ScrollView } from 'react-native';
import type { Display } from '../display';
import { useTheme } from '../display';
import { Button, Choices, Heading, Words } from '../ui';

const ON_OFF: [boolean, string][] = [[false, 'Off'], [true, 'On']];

export function Settings({ display, onChange, error, email, onSignOut }: {
  display: Display;
  onChange: (change: Partial<Display>, spoken: string) => void;
  error: string;
  email: string;
  onSignOut: () => void;
}) {
  const { space } = useTheme();
  return (
    <ScrollView contentContainerStyle={{ padding: space[4], gap: space[3] }}>
      <Heading>Settings</Heading>
      {error !== '' && <Words bold accessibilityRole="alert" accessibilityLiveRegion="assertive">{error}</Words>}
      <Choices
        title="Colours"
        options={[['system', 'Same as phone'], ['light', 'Light'], ['dark', 'Dark']]}
        value={display.theme}
        onChange={(theme) => onChange({ theme }, `Colours: ${theme === 'system' ? 'same as phone' : theme}`)}
      />
      <Choices
        title="High contrast"
        options={ON_OFF}
        value={display.high_contrast}
        onChange={(on) => onChange({ high_contrast: on }, `High contrast ${on ? 'on' : 'off'}`)}
      />
      <Choices
        title="Text size"
        options={[[1, 'Normal'], [1.25, 'Large'], [1.5, 'Larger'], [2, 'Largest']]}
        value={display.text_scale}
        onChange={(text_scale) => onChange({ text_scale }, 'Text size changed')}
      />
      <Choices
        title="Spoken feedback"
        options={ON_OFF}
        value={display.voice_mode}
        onChange={(on) => onChange({ voice_mode: on }, `Spoken feedback ${on ? 'on' : 'off'}`)}
      />
      <Words>When on, MedSathi says the screen name and your setting changes aloud.</Words>
      <Words style={{ marginTop: space[5] }}>Signed in as {email}.</Words>
      <Button label="Sign out" onPress={onSignOut} />
    </ScrollView>
  );
}

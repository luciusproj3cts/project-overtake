import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Button } from '../../components/ui/Button';
import { colors, space, type } from '../../theme/tokens';
import { useSession } from '../auth/useSession';
import { pickPhoto } from './pickPhoto';
import { preparePhoto } from './preparePhoto';
import { publicPhotoUrl, uploadPhoto } from './uploadPhoto';

/**
 * TEMPORARY (Task 8 phone check, development builds only): pick → prepare → upload one photo and
 * show the result. Removed when Task 9 replaces the profile setup placeholder.
 */
export function DevPhotoTest() {
  const { session } = useSession();
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);

  async function run() {
    const userId = session?.user.id;
    if (!userId) {
      return;
    }
    setBusy(true);
    setReport(null);
    setLink(null);
    try {
      const picked = await pickPhoto('library');
      if (!picked) {
        setReport('Cancelled');
        return;
      }
      const started = Date.now();
      const photo = await preparePhoto(picked);
      const path = await uploadPhoto('car-photos', userId, photo.uri);
      setReport(
        `${photo.width} × ${photo.height} px · ${Math.round(photo.bytes / 1024)} KB · ` +
          `${((Date.now() - started) / 1000).toFixed(1)} s\n${path}`,
      );
      setLink(publicPhotoUrl('car-photos', path));
    } catch (e) {
      setReport(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.box}>
      <Button
        label="Test photo upload"
        variant="secondary"
        loading={busy}
        onPress={() => void run()}
      />
      {report ? <Text style={styles.report}>{report}</Text> : null}
      {link ? <Image source={{ uri: link }} style={styles.preview} resizeMode="contain" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.md, marginTop: space.xl },
  report: { ...type.label, color: colors.ink },
  preview: { width: '100%', height: 240, backgroundColor: colors.paperDeep },
});

import { Image } from 'expo-image';
import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { photoUri } from '../db/momentsRepo';
import type { Photo } from '../db/schema';

/** Visor a pantalla completa: desliza para cambiar de foto, toca para cerrar. */
export function PhotoViewer({ photos, startIndex = 0, onClose }: { photos: Photo[]; startIndex?: number; onClose: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(startIndex);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={s.bg}>
        <FlatList
          data={photos}
          keyExtractor={(p) => p.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={startIndex}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => (
            <Pressable style={{ width, height }} onPress={onClose}>
              <Image source={{ uri: photoUri(item.localPath) }} style={{ width, height }} contentFit="contain" />
            </Pressable>
          )}
        />
        <Pressable style={[s.close, { top: insets.top + 12 }]} onPress={onClose} hitSlop={12}>
          <Text style={s.closeTxt}>✕</Text>
        </Pressable>
        {photos.length > 1 && (
          <Text style={[s.count, { bottom: insets.bottom + 24 }]}>{index + 1} / {photos.length}</Text>
        )}
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#000' },
  close: { position: 'absolute', right: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  closeTxt: { color: '#fff', fontSize: 20, fontWeight: '800' },
  count: { position: 'absolute', alignSelf: 'center', color: '#fff', fontWeight: '700', backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },
});

import { Image } from 'expo-image';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PhotoViewer } from '../../components/PhotoViewer';
import { getMoment, photoUri, type MomentWithPhotos } from '../../db/momentsRepo';
import { useI18n } from '../../lib/i18n';
import { C, softShadow } from '../../lib/theme';

const GALLERY_H = 320; // alto de las fotos en la vista

/** Vista de solo lectura de un momento (sin formulario). */
export default function ViewMoment() {
  const { t, fmt } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { width: screenW } = useWindowDimensions();
  const W = screenW - 32; // ancho útil (padding de 16 a cada lado)
  const [m, setM] = useState<MomentWithPhotos | null>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const [page, setPage] = useState(0);

  useFocusEffect(useCallback(() => {
    getMoment(id).then((x) => {
      if (!x || x.deletedAt) router.back(); // se eliminó desde la edición
      else setM(x);
    });
  }, [id]));

  if (!m) return null;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 32 + insets.bottom }}>
      <Stack.Screen options={{
        title: t('view.title'),
        headerRight: () => (
          <Pressable onPress={() => router.push(`/moment/${id}`)} hitSlop={12} style={s.hdrBtn}>
            <Text style={s.hdrTxt}>✏️ {t('view.edit')}</Text>
          </Pressable>
        ),
      }} />

      {m.photos.length > 0 ? (
        <View>
          <FlatList
            data={m.photos}
            keyExtractor={(p) => p.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            getItemLayout={(_, i) => ({ length: W, offset: W * i, index: i })}
            onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / W))}
            style={{ width: W, borderRadius: 18 }}
            renderItem={({ item, index }) => (
              <Pressable onPress={() => setZoom(index)} style={{ width: W }}>
                <Image source={{ uri: photoUri(item.localPath) }} style={{ width: W, height: GALLERY_H, borderRadius: 18 }} contentFit="cover" />
              </Pressable>
            )}
          />
          <View style={s.badge} pointerEvents="none"><Text style={s.badgeTxt}>🔍</Text></View>
          {m.photos.length > 1 && (
            <View style={s.dots}>
              {m.photos.map((p, i) => <View key={p.id} style={[s.dot, i === page && s.dotOn]} />)}
            </View>
          )}
        </View>
      ) : (
        <View style={[s.empty, { height: GALLERY_H }]}><Text style={{ fontSize: 64 }}>🧱</Text></View>
      )}

      <View style={s.card}>
        <Text style={s.title}>{m.isFavorite ? '⭐ ' : ''}{m.title}</Text>
        <Text style={s.date}>{fmt(m.date)}</Text>
        {!!m.setNumber && <View style={s.chip}><Text style={s.chipTxt}>🧱 Set {m.setNumber}</Text></View>}
        {!!m.note && <Text style={s.note} selectable>{m.note}</Text>}
      </View>

      <Pressable style={s.btn} onPress={() => router.push(`/postcard/${id}`)}>
        <Text style={s.btnTxt}> {t('post.share')}</Text>
      </Pressable>

      {zoom !== null && <PhotoViewer photos={m.photos} startIndex={zoom} onClose={() => setZoom(null)} />}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hdrBtn: { backgroundColor: 'rgba(255,255,255,0.55)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  hdrTxt: { fontWeight: '800', color: C.ink, fontSize: 13 },
  empty: { borderRadius: 18, backgroundColor: C.yellowP, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', right: 10, top: 10, backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 14, paddingHorizontal: 8, paddingVertical: 4 },
  badgeTxt: { fontSize: 14 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#D9D2C0' },
  dotOn: { backgroundColor: C.red, width: 20 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 16, gap: 8, ...softShadow },
  title: { fontSize: 22, fontWeight: '900', color: C.ink },
  date: { fontSize: 13, fontWeight: '700', color: C.muted },
  chip: { alignSelf: 'flex-start', backgroundColor: C.yellowP, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  chipTxt: { fontSize: 12, fontWeight: '700', color: C.ink },
  note: { fontSize: 15, lineHeight: 22, color: C.ink, marginTop: 4 },
  btn: { backgroundColor: C.blueP, padding: 15, borderRadius: 16, alignItems: 'center' },
  btnTxt: { color: C.ink, fontWeight: '900', fontSize: 16 },
});

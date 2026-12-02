import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { photoUri, type MomentWithPhotos } from '../db/momentsRepo';
import { useI18n } from '../lib/i18n';
import { C, softShadow } from '../lib/theme';
import { PhotoViewer } from './PhotoViewer';

type CardProps = {
  item: MomentWithPhotos;
  showShare?: boolean; // botón de compartir en la esquina del título
  zoom?: boolean;      // tocar la miniatura abre el visor a pantalla completa
  viewMode?: boolean;  // tocar la tarjeta abre la vista de solo lectura (no el formulario)
};

export function MomentCard({ item, showShare, zoom, viewMode }: CardProps) {
  const { fmt, t } = useI18n();
  const [zoomOpen, setZoomOpen] = useState(false);
  const first = item.photos[0];

  return (
    <>
      <Pressable style={s.card} onPress={() => router.push(viewMode ? `/view/${item.id}` : `/moment/${item.id}`)}>
        {first ? (
          zoom ? (
            <Pressable onPress={() => setZoomOpen(true)} hitSlop={4}>
              <Image source={{ uri: photoUri(first.thumbPath) }} style={s.thumb} contentFit="cover" />
              <View style={s.zoomBadge}><Text style={s.zoomTxt}>🔍</Text></View>
            </Pressable>
          ) : (
            <Image source={{ uri: photoUri(first.thumbPath) }} style={s.thumb} contentFit="cover" />
          )
        ) : (
          <View style={[s.thumb, s.noPhoto]}><Text style={{ fontSize: 28 }}>🧱</Text></View>
        )}
        <View style={{ flex: 1 }}>
          <View style={s.titleRow}>
            <Text style={s.title} numberOfLines={2}>{item.isFavorite ? '⭐ ' : ''}{item.title}</Text>
            {showShare && (
              <Pressable style={s.shareBtn} onPress={() => router.push(`/postcard/${item.id}`)} hitSlop={6}>
                <Text style={s.shareTxt}> {t('post.share')}</Text>
              </Pressable>
            )}
          </View>
          <Text style={s.date}>{fmt(item.date)}</Text>
          {!!item.note && <Text style={s.note} numberOfLines={2}>{item.note}</Text>}
        </View>
      </Pressable>
      {zoomOpen && <PhotoViewer photos={item.photos} onClose={() => setZoomOpen(false)} />}
    </>
  );
}

type ListProps = {
  items: MomentWithPhotos[];
  empty: string;
  showShare?: boolean;
  zoom?: boolean;
  viewMode?: boolean;
};

export function MomentList({ items, empty, showShare, zoom, viewMode }: ListProps) {
  return (
    <FlatList
      data={items}
      keyExtractor={(m) => m.id}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 100 }}
      ListEmptyComponent={<Text style={s.empty}>{empty}</Text>}
      renderItem={({ item }) => <MomentCard item={item} showShare={showShare} zoom={zoom} viewMode={viewMode} />}
    />
  );
}

const s = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, backgroundColor: C.card, borderRadius: 16, padding: 10, alignItems: 'flex-start', ...softShadow },
  thumb: { width: 72, height: 72, borderRadius: 12 },
  noPhoto: { backgroundColor: C.yellowP, alignItems: 'center', justifyContent: 'center' },
  zoomBadge: { position: 'absolute', right: 4, bottom: 4, backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 10, paddingHorizontal: 5, paddingVertical: 2 },
  zoomTxt: { fontSize: 11 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  title: { flex: 1, fontSize: 16, fontWeight: '800', color: C.ink },
  shareBtn: { backgroundColor: C.blueP, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16 },
  shareTxt: { fontSize: 13, fontWeight: '800', color: C.ink },
  date: { fontSize: 12, color: C.muted, marginTop: 2 },
  note: { fontSize: 13, color: C.ink, marginTop: 4 },
  empty: { textAlign: 'center', color: C.muted, marginTop: 60, fontSize: 15, paddingHorizontal: 24 },
});

import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Selector } from '../../components/FilterSelector';
import { MomentCard } from '../../components/MomentList';
import { PickerSheet, type Option } from '../../components/PickerSheet';
import { countMoments, findMoments, getYears, type MomentWithPhotos } from '../../db/momentsRepo';
import { useI18n } from '../../lib/i18n';
import { C, softShadow } from '../../lib/theme';

const PAGE = 10; // se muestran los 10 favoritos más recientes; "Ver más" trae otros 10

export default function Favorites() {
  const { t, months, monthsShort } = useI18n();
  const [year, setYear] = useState<number | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [day, setDay] = useState<number | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const [sheet, setSheet] = useState<'year' | 'month' | 'day' | null>(null);

  const [items, setItems] = useState<MomentWithPhotos[]>([]);
  const [total, setTotal] = useState(0);
  const [years, setYears] = useState<number[]>([]);

  useEffect(() => { setLimit(PAGE); }, [year, month, day]); // al cambiar un filtro, vuelve a los primeros 10

  useFocusEffect(useCallback(() => {
    let alive = true;
    (async () => {
      const f = { fav: true, year, month, day };
      const [rows, count, yrs] = await Promise.all([findMoments(f, limit), countMoments(f), getYears({ fav: true })]);
      if (!alive) return;
      setItems(rows); setTotal(count); setYears(yrs);
    })();
    return () => { alive = false; };
  }, [year, month, day, limit]));

  const hasFilters = year !== null || month !== null || day !== null;
  const clear = () => { setYear(null); setMonth(null); setDay(null); };

  const allOpt: Option = { label: t('rep.all'), value: null };
  const yearOptions: Option[] = [allOpt, ...years.map((y) => ({ label: String(y), value: y }))];
  const monthOptions: Option[] = [allOpt, ...monthsShort.map((n, i) => ({ label: n, value: i }))];
  const dayOptions: Option[] = [allOpt, ...Array.from({ length: 31 }, (_, i) => ({ label: String(i + 1), value: i + 1 }))];

  const noFavsAtAll = years.length === 0; // no hay ningún favorito (sin importar los filtros)

  const header = !noFavsAtAll ? (
    <View style={s.filterCard}>
      <View style={s.head}>
        <Text style={s.h}>🔎 {t('rep.filters')}</Text>
        {hasFilters && <Pressable onPress={clear} hitSlop={10}><Text style={s.clear}>✕ {t('rep.clear')}</Text></Pressable>}
      </View>
      <View style={s.row}>
        <Selector label={t('rep.year')} value={year === null ? t('rep.all') : String(year)} active={year !== null} onPress={() => setSheet('year')} />
        <Selector label={t('rep.month')} value={month === null ? t('rep.all') : months[month]} active={month !== null} onPress={() => setSheet('month')} />
        <Selector label={t('rep.day')} value={day === null ? t('rep.all') : String(day)} active={day !== null} onPress={() => setSheet('day')} />
      </View>
      <Text style={s.count}>{t('list.showing', { n: items.length, total })}</Text>
    </View>
  ) : null;

  return (
    <>
      <FlatList
        data={items}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 100 }}
        ListHeaderComponent={header}
        ListEmptyComponent={<Text style={s.empty}>{noFavsAtAll ? t('fav.empty') : t('rep.none')}</Text>}
        ListFooterComponent={total > limit ? (
          <Pressable style={s.more} onPress={() => setLimit(limit + PAGE)}>
            <Text style={s.moreTxt}>{t('list.more')} ({total - limit})</Text>
          </Pressable>
        ) : null}
        renderItem={({ item }) => <MomentCard item={item} showShare zoom viewMode />}
      />

      <PickerSheet visible={sheet === 'year'} title={t('rep.year')} options={yearOptions} selected={year} onSelect={setYear} onClose={() => setSheet(null)} />
      <PickerSheet visible={sheet === 'month'} title={t('rep.month')} options={monthOptions} selected={month} onSelect={setMonth} onClose={() => setSheet(null)} />
      <PickerSheet visible={sheet === 'day'} title={t('rep.day')} options={dayOptions} selected={day} onSelect={setDay} onClose={() => setSheet(null)} />
    </>
  );
}

const s = StyleSheet.create({
  filterCard: { backgroundColor: '#fff', borderRadius: 18, padding: 14, gap: 12, ...softShadow },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  h: { fontSize: 16, fontWeight: '900', color: C.ink },
  clear: { color: C.red, fontWeight: '700', fontSize: 13 },
  row: { flexDirection: 'row', gap: 8 },
  count: { color: C.muted, fontSize: 12, fontWeight: '600' },
  empty: { textAlign: 'center', color: C.muted, marginTop: 40, fontSize: 15, paddingHorizontal: 24 },
  more: { backgroundColor: C.blueP, paddingVertical: 14, borderRadius: 16, alignItems: 'center', marginTop: 4 },
  moreTxt: { color: C.ink, fontWeight: '800', fontSize: 15 },
});

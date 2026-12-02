import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Selector } from '../../components/FilterSelector';
import { MomentCard } from '../../components/MomentList';
import { PickerSheet, type Option } from '../../components/PickerSheet';
import {
  findMoments, getLatestMonth, getMomentStats, getMonthCounts, getTopMonth, getYears,
  type MomentWithPhotos,
} from '../../db/momentsRepo';
import { useI18n } from '../../lib/i18n';
import { C, softShadow } from '../../lib/theme';

const PAGE = 10; // resultados que se muestran por tanda

type Top = { y: number; m: number; n: number } | null;

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && s.chipOn]}>
      <Text style={[s.chipTxt, active && { fontWeight: '800' }]}>{label}</Text>
    </Pressable>
  );
}

export default function Report() {
  const { t, months, monthsShort } = useI18n();
  const [ready, setReady] = useState(false);
  const [year, setYear] = useState<number | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [onlyFav, setOnlyFav] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const [sheet, setSheet] = useState<'year' | 'month' | null>(null);

  const [years, setYears] = useState<number[]>([]);
  const [stats, setStats] = useState({ total: 0, days: 0, fav: 0, photos: 0 });
  const [perMonth, setPerMonth] = useState<number[]>(Array(12).fill(0));
  const [top, setTop] = useState<Top>(null);
  const [items, setItems] = useState<MomentWithPhotos[]>([]);

  useEffect(() => { setLimit(PAGE); }, [year, month, onlyFav]); // al cambiar un filtro, vuelve a los primeros 10

  useFocusEffect(useCallback(() => {
    let alive = true;
    (async () => {
      // Primera vez: arrancar en el último mes que tenga momentos (o el mes actual si aún no hay ninguno)
      if (!ready) {
        const latest = await getLatestMonth();
        if (!alive) return;
        const now = new Date();
        setYear(latest?.y ?? now.getFullYear());
        setMonth(latest?.m ?? now.getMonth());
        setReady(true);
        return;
      }
      const f = { fav: onlyFav, year, month };
      const byYear = { fav: onlyFav, year };
      const [yrs, st, pm, tp, rows] = await Promise.all([
        getYears(), getMomentStats(f), getMonthCounts(byYear), getTopMonth(byYear), findMoments(f, limit),
      ]);
      if (!alive) return;
      setYears(Array.from(new Set([new Date().getFullYear(), ...yrs])).sort((a, b) => b - a));
      setStats(st); setPerMonth(pm); setTop(tp); setItems(rows);
    })();
    return () => { alive = false; };
  }, [ready, year, month, onlyFav, limit]));

  if (!ready) return null;

  const hasFilters = year !== null || month !== null || onlyFav;
  const clear = () => { setYear(null); setMonth(null); setOnlyFav(false); }; // muestra todo (siempre de 10 en 10)
  const topActive = !!top && year === top.y && month === top.m;
  const applyTop = () => {
    if (!top) return;
    if (topActive) { setYear(null); setMonth(null); } else { setYear(top.y); setMonth(top.m); }
  };

  const yearOptions: Option[] = [{ label: t('rep.all'), value: null }, ...years.map((y) => ({ label: String(y), value: y }))];
  const monthOptions: Option[] = [{ label: t('rep.all'), value: null }, ...monthsShort.map((n, i) => ({ label: n, value: i }))];

  const max = Math.max(1, ...perMonth);
  const box = (n: number, label: string, color: string) => (
    <View style={[s.box, { backgroundColor: color }]}><Text style={s.n}>{n}</Text><Text style={s.l}>{label}</Text></View>
  );

  return (
    <>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}>
        <View style={s.grid}>
          {box(stats.total, t('rep.moments'), C.yellowP)}
          {box(stats.days, t('rep.days'), C.blueP)}
          {box(stats.photos, t('rep.photos'), C.pinkP)}
          {box(stats.fav, t('rep.favs'), C.greenP)}
        </View>

        <View style={s.filterCard}>
          <View style={s.filterHead}>
            <Text style={s.h}>{t('rep.filters')}</Text>
            {hasFilters && (
              <Pressable onPress={clear} hitSlop={10}><Text style={s.clear}>✕ {t('rep.clear')}</Text></Pressable>
            )}
          </View>
          <View style={s.selRow}>
            <Selector label={t('rep.year')} value={year === null ? t('rep.all') : String(year)} active={year !== null} onPress={() => setSheet('year')} />
            <Selector label={t('rep.month')} value={month === null ? t('rep.all') : months[month]} active={month !== null} onPress={() => setSheet('month')} />
          </View>
          <View style={s.chipRow}>
            <Chip label={t('rep.onlyFav')} active={onlyFav} onPress={() => setOnlyFav(!onlyFav)} />
            {top && <Chip label={t('rep.top')} active={topActive} onPress={applyTop} />}
          </View>
          {top && <Text style={s.topInfo}>🏆 {t('rep.topVal', { m: months[top.m], y: top.y, n: top.n })}</Text>}
        </View>

        <Text style={s.h}>{t('rep.byMonth')}</Text>
        {perMonth.map((c, i) => (
          <Pressable key={i} style={s.bar} onPress={() => setMonth(month === i ? null : i)}>
            <Text style={[s.mon, month === i && { color: C.ink, fontWeight: '900' }]}>{monthsShort[i]}</Text>
            <View style={[s.fill, { width: `${(c / max) * 70}%`, opacity: c ? 1 : 0.15, backgroundColor: month === i ? C.red : C.pinkP }]} />
            <Text style={s.cnt}>{c}</Text>
          </Pressable>
        ))}

        <Text style={s.h}>{t('rep.results', { n: stats.total })}</Text>
        {items.length > 0 && <Text style={s.topInfo}>{t('list.showing', { n: items.length, total: stats.total })}</Text>}
        {items.length === 0 && <Text style={s.none}>{t('rep.none')}</Text>}
        {items.map((m) => <MomentCard key={m.id} item={m} viewMode zoom />)}
        {stats.total > limit && (
          <Pressable style={s.more} onPress={() => setLimit(limit + PAGE)}>
            <Text style={s.moreTxt}>{t('list.more')} ({stats.total - limit})</Text>
          </Pressable>
        )}
      </ScrollView>

      <PickerSheet visible={sheet === 'year'} title={t('rep.year')} options={yearOptions} selected={year} onSelect={setYear} onClose={() => setSheet(null)} />
      <PickerSheet visible={sheet === 'month'} title={t('rep.month')} options={monthOptions} selected={month} onSelect={setMonth} onClose={() => setSheet(null)} />
    </>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  box: { width: '48.5%', borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12 },
  n: { fontSize: 22, fontWeight: '900', color: C.ink },
  l: { color: C.ink, fontWeight: '600', fontSize: 12 },
  h: { fontSize: 16, fontWeight: '900', color: C.ink },

  filterCard: { backgroundColor: '#fff', borderRadius: 18, padding: 14, gap: 12, ...softShadow },
  filterHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  clear: { color: C.red, fontWeight: '700', fontSize: 13 },
  selRow: { flexDirection: 'row', gap: 10 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: C.bg, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16 },
  chipOn: { backgroundColor: C.yellowP },
  chipTxt: { color: C.ink, fontSize: 13 },
  topInfo: { color: C.muted, fontWeight: '600', fontSize: 12 },

  bar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mon: { width: 38, color: C.muted, fontWeight: '700', fontSize: 12 },
  fill: { height: 12, borderRadius: 6, minWidth: 6 },
  cnt: { color: C.ink, fontWeight: '700', fontSize: 12 },
  none: { color: C.muted, textAlign: 'center', marginVertical: 12 },
  more: { backgroundColor: C.blueP, paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
  moreTxt: { color: C.ink, fontWeight: '800', fontSize: 15 },
});

import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '../lib/i18n';
import { C } from '../lib/theme';

const MIN_YEAR = 1970;

type Props = {
  visible: boolean;
  year: number;
  month: number;
  maxYear: number;
  maxMonth: number;
  onSelect: (y: number, m: number) => void;
  onClose: () => void;
};

/** Hoja para saltar directo a cualquier mes y año (sin retroceder mes a mes). */
export function DateJumpSheet({ visible, year, month, maxYear, maxMonth, onSelect, onClose }: Props) {
  const { t, monthsShort } = useI18n();
  const [selYear, setSelYear] = useState(year);
  const [mode, setMode] = useState<'months' | 'years'>('months');

  useEffect(() => { if (visible) { setSelYear(year); setMode('months'); } }, [visible, year]);

  const years = Array.from({ length: maxYear - MIN_YEAR + 1 }, (_, i) => maxYear - i);
  const choose = (y: number, m: number) => { onSelect(y, m); onClose(); };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={s.backdrop} onPress={onClose}>
        <Pressable style={s.sheet} onPress={() => {}}>
          <View style={s.handle} />
          <Text style={s.title}>📅 {t('home.goTo')}</Text>

          <View style={s.yearRow}>
            <Pressable onPress={() => setSelYear(selYear - 1)} disabled={selYear <= MIN_YEAR} hitSlop={12}>
              <Text style={[s.arrow, selYear <= MIN_YEAR && s.off]}>‹</Text>
            </Pressable>
            <Pressable onPress={() => setMode(mode === 'years' ? 'months' : 'years')} style={s.yearBtn}>
              <Text style={s.year}>{selYear} ▾</Text>
            </Pressable>
            <Pressable onPress={() => setSelYear(selYear + 1)} disabled={selYear >= maxYear} hitSlop={12}>
              <Text style={[s.arrow, selYear >= maxYear && s.off]}>›</Text>
            </Pressable>
          </View>

          {mode === 'months' ? (
            <View style={s.grid}>
              {monthsShort.map((n, i) => {
                const disabled = selYear === maxYear && i > maxMonth;
                const on = selYear === year && i === month;
                return (
                  <Pressable key={i} disabled={disabled} style={[s.item, on && s.itemOn, disabled && s.off]} onPress={() => choose(selYear, i)}>
                    <Text style={[s.itemTxt, on && { fontWeight: '900' }]}>{n}</Text>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <ScrollView style={{ maxHeight: 260 }} showsVerticalScrollIndicator={false}>
              <View style={s.grid}>
                {years.map((y) => (
                  <Pressable key={y} style={[s.item, y === selYear && s.itemOn]} onPress={() => { setSelYear(y); setMode('months'); }}>
                    <Text style={[s.itemTxt, y === selYear && { fontWeight: '900' }]}>{y}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          )}

          <Pressable style={s.todayBtn} onPress={() => choose(maxYear, maxMonth)}>
            <Text style={s.todayTxt}>{t('home.today')}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36, gap: 14 },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: '#DCD5C3' },
  title: { fontSize: 18, fontWeight: '900', color: C.ink, textAlign: 'center' },
  yearRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { fontSize: 38, fontWeight: '800', color: C.red, paddingHorizontal: 16 },
  yearBtn: { backgroundColor: '#fff', paddingHorizontal: 22, paddingVertical: 8, borderRadius: 18 },
  year: { fontSize: 22, fontWeight: '900', color: C.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  item: { width: '31%', backgroundColor: '#fff', paddingVertical: 12, borderRadius: 14, alignItems: 'center' },
  itemOn: { backgroundColor: C.yellowP },
  itemTxt: { color: C.ink, fontSize: 15 },
  off: { opacity: 0.3 },
  todayBtn: { backgroundColor: C.blueP, paddingVertical: 13, borderRadius: 16, alignItems: 'center' },
  todayTxt: { color: C.ink, fontWeight: '800', fontSize: 15 },
});

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { C } from '../lib/theme';

/** Botón de filtro con etiqueta pequeña y valor actual (abre una hoja de opciones). */
export function Selector({ label, value, active, onPress }: { label: string; value: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable style={[s.sel, active && s.selOn]} onPress={onPress}>
      <View style={{ flex: 1 }}>
        <Text style={s.label}>{label}</Text>
        <Text style={s.value} numberOfLines={1}>{value}</Text>
      </View>
      <Text style={s.chev}>▾</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  sel: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: C.bg, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12 },
  selOn: { backgroundColor: C.yellowP },
  label: { fontSize: 11, fontWeight: '700', color: C.muted },
  value: { fontSize: 15, fontWeight: '800', color: C.ink },
  chev: { fontSize: 16, color: C.ink, marginLeft: 4 },
});

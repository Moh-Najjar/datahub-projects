import { StyleSheet, View } from 'react-native';
import { Icon, type IconName } from '@/components/Icon';
import { colors, radius, type ColorName } from '@/theme/tokens';

export interface IconTileProps {
  icon: IconName;
  color?: ColorName;
  background?: ColorName;
  size?: number;
}

/** An icon on a soft tinted square. */
export function IconTile({ icon, color = 'primary', background = 'primarySoft', size = 44 }: IconTileProps) {
  return (
    <View style={[styles.tile, { width: size, height: size, backgroundColor: colors[background] }]}>
      <Icon name={icon} color={color} size={size / 2} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});

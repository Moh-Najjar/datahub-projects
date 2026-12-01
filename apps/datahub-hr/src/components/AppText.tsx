import { Platform, StyleSheet, Text, type TextProps } from 'react-native';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, type ColorName } from '@/theme/tokens';
import { ARABIC_LINE_HEIGHT_SCALE, fontFamilies, textVariants, type TextVariant } from '@/theme/typography';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: ColorName;
}

/** The only way text is rendered: language font, type scale, colour and writing direction. */
export function AppText({ variant = 'body', color = 'text', style, ...props }: AppTextProps) {
  const { locale, isRtl } = useI18n();
  const { fontSize, lineHeight, weight } = textVariants[variant];
  return (
    <Text
      maxFontSizeMultiplier={1.6}
      {...props}
      style={[
        {
          fontFamily: fontFamilies[locale][weight],
          fontSize,
          lineHeight: locale === 'ar' ? Math.round(lineHeight * ARABIC_LINE_HEIGHT_SCALE) : lineHeight,
          color: colors[color],
        },
        // iOS aligns by the text's own script unless told the layout direction.
        Platform.OS === 'ios' && (isRtl ? styles.rtl : styles.ltr),
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  ltr: { writingDirection: 'ltr' },
  rtl: { writingDirection: 'rtl' },
});

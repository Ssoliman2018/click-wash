import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../../theme';

type Props = {
  title: string;
};

export function ScreenPlaceholder({ title }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.caption}>Placeholder screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: colors.canvas,
  },
  title: {
    ...typography.placeholderTitle,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  caption: {
    ...typography.placeholderCaption,
    color: colors.textSecondary,
  },
});

import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';

import { colors } from '../../theme';

import { listTabScreenStyles as styles } from './listTabScreenStyles';

type Props = {
  title: string;
  subtitle: string;
  onAddPress: () => void;
  addAccessibilityLabel: string;
};

export function TabListScreenHeader({
  title,
  subtitle,
  onAddPress,
  addAccessibilityLabel,
}: Props) {
  return (
    <View style={styles.header}>
      <View style={styles.headerText}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <Pressable
        style={({ pressed }) => [styles.addBtn, pressed && styles.addBtnPressed]}
        onPress={onAddPress}
        accessibilityRole="button"
        accessibilityLabel={addAccessibilityLabel}
      >
        <Ionicons name="add" size={22} color={colors.textOnPrimary} />
      </Pressable>
    </View>
  );
}

import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';

import { HomeSurfaceCard } from '../home';
import { colors } from '../../theme';

import { listTabScreenStyles as styles } from './listTabScreenStyles';

type Props = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  ctaLabel: string;
  onCtaPress: () => void;
};

export function TabListEmptyCard({ icon, title, body, ctaLabel, onCtaPress }: Props) {
  return (
    <View style={styles.emptyWrap}>
      <HomeSurfaceCard style={styles.emptyCard}>
        <View style={styles.emptyIcon}>
          <Ionicons name={icon} size={36} color={colors.primary} />
        </View>
        <Text style={styles.emptyTitle}>{title}</Text>
        <Text style={styles.emptyBody}>{body}</Text>
        <Pressable
          style={({ pressed }) => [styles.primaryCta, pressed && styles.primaryCtaPressed]}
          onPress={onCtaPress}
          accessibilityRole="button"
        >
          <Text style={styles.primaryCtaText}>{ctaLabel}</Text>
        </Pressable>
      </HomeSurfaceCard>
    </View>
  );
}

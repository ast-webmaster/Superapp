import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { AppText, Chip } from '@/shared/ui';

/** Same questions as the web AI chat's start screen. */
const EXAMPLES = [
  'Stok barang per brand saat ini',
  'PO yang belum disetujui',
  'Customer dengan outstanding terbesar',
] as const;

const ORB_SIZE = 76;

/** Time-of-day greeting, with the web chat's cut-offs. */
function greeting(hour: number) {
  if (hour < 11) return 'Selamat pagi';
  if (hour < 15) return 'Selamat siang';
  if (hour < 19) return 'Selamat sore';
  return 'Selamat malam';
}

/** The web chat's orb: a soft blue-to-violet sphere. An illustration, so its colors are not tokens. */
function Orb() {
  const lift = useSharedValue(0);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (reduceMotion) return;
    // The web orb floats on a 6s loop: 3s up, 3s back.
    lift.value = withRepeat(
      withTiming(-8, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [lift, reduceMotion]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }] }));

  return (
    <Animated.View aria-hidden className="shadow-card" style={style}>
      <Svg width={ORB_SIZE} height={ORB_SIZE}>
        <Defs>
          <RadialGradient id="orb" cx="35%" cy="30%" r="75%" fx="35%" fy="30%">
            <Stop offset="0" stopColor="#ffffff" />
            <Stop offset="0.22" stopColor="#d3e6ff" />
            <Stop offset="0.55" stopColor="#8fa8ff" />
            <Stop offset="1" stopColor="#b79cff" />
          </RadialGradient>
        </Defs>
        <Circle cx={ORB_SIZE / 2} cy={ORB_SIZE / 2} r={ORB_SIZE / 2} fill="url(#orb)" />
      </Svg>
    </Animated.View>
  );
}

export interface WelcomeProps {
  /** The signed-in user's full name; only the first word is used. */
  name?: string;
  onChoose: (question: string) => void;
}

/** The start of a new chat: greeting, a line about what to ask, and three questions to try. */
export function Welcome({ name, onChoose }: WelcomeProps) {
  const firstName = name?.trim().split(/\s+/)[0];
  const hello = greeting(new Date().getHours());

  return (
    <View className="flex-1 items-center justify-center gap-4 p-5">
      <Orb />
      <View className="items-center gap-1">
        <AppText variant="title" className="text-center">
          {firstName ? `${hello}, ${firstName}` : hello}
        </AppText>
        <AppText variant="title" tone="muted" className="text-center">
          Ada yang bisa saya bantu hari ini?
        </AppText>
      </View>
      <AppText tone="muted" className="text-center">
        Tanyakan data Superapp dengan bahasa sehari-hari. Coba salah satu contoh ini:
      </AppText>
      <View
        role="group"
        aria-label="Contoh pertanyaan"
        className="flex-row flex-wrap justify-center gap-2">
        {EXAMPLES.map((question) => (
          <Chip
            key={question}
            label={question}
            className="max-w-full"
            onPress={() => onChoose(question)}
          />
        ))}
      </View>
    </View>
  );
}

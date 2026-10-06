import { Pressable, Text, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSegments } from 'expo-router';
import { Building2, FileText, LayoutGrid, PenLine } from 'lucide-react-native';

const tabs = [
  { name: 'dashboard', label: 'Tổng quan', icon: LayoutGrid },
  { name: 'contracts', label: 'Hợp đồng', icon: FileText },
  { name: 'to-sign', label: 'Cần ký', icon: PenLine },
  { name: 'partners', label: 'Đối tác', icon: Building2 },
] as const;

const formScreens = ['create', 'add'];

export function BottomNav({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const segments = useSegments() as string[];
  const activeName = state.routes[state.index]?.name;

  if (formScreens.includes(segments[segments.length - 1])) return null;

  return (
    <View
      className="border-t border-slate-200/80 bg-white px-3 pt-2"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
      <View className="flex-row items-center">
        {tabs.map(({ name, label, icon: Icon }) => {
          const route = state.routes.find((item) => item.name === name);
          if (!route) return null;
          const focused = activeName === name;
          return (
            <Pressable
              key={name}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              onPress={() => {
                const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!event.defaultPrevented) navigation.navigate(route.name as never);
              }}
              className="flex-1 items-center">
              <View className="h-6 w-9 items-center justify-center">
                <Icon
                  size={20}
                  color={focused ? '#0052cc' : '#94a3b8'}
                  fill={focused && name === 'dashboard' ? '#0052cc' : 'none'}
                  strokeWidth={focused ? 2.2 : 1.8}
                />
              </View>
              <Text className={`text-[10px] tracking-tight ${focused ? 'font-bold text-brand' : 'font-medium text-slate-400'}`}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

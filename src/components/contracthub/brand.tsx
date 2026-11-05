import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { FileText } from 'lucide-react-native';

type LogoProps = {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  dark?: boolean;
  compact?: boolean;
};

const boxSize = { sm: 'h-8 w-8 rounded-lg', md: 'h-9 w-9 rounded-xl', lg: 'h-10 w-10 rounded-xl' };
const iconSize = { sm: 16, md: 20, lg: 20 };

export function Logo({ size = 'md', dark = false, compact = false, className = '' }: LogoProps) {
  return (
    <View style={compact ? { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1, minWidth: 0 } : undefined} className={`flex-row items-center gap-2.5 ${className}`}>
      <View style={compact ? { flexShrink: 0 } : undefined} className={`items-center justify-center bg-brand shadow-sm ${boxSize[size]}`}>
        <FileText size={iconSize[size]} color="#fff" strokeWidth={2.2} />
      </View>
      <View style={compact ? { flexShrink: 1, minWidth: 0 } : undefined}>
        <Text numberOfLines={compact ? 1 : undefined} ellipsizeMode="tail" className={`font-bold leading-tight ${dark ? 'text-white' : 'text-slate-900'} ${size === 'lg' ? 'text-[17px]' : 'text-sm'}`}>
          ContractHub
        </Text>
        <Text numberOfLines={compact ? 1 : undefined} ellipsizeMode="tail" className={`text-[10px] font-medium ${dark ? 'text-blue-200/70' : 'text-slate-500'}`}>
          Hợp đồng điện tử
        </Text>
      </View>
    </View>
  );
}

type AvatarProps = {
  initials: string;
  avatarUrl?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  onPress?: () => void;
};

const avatarBox = { xs: 'h-6 w-6', sm: 'h-8 w-8', md: 'h-9 w-9', lg: 'h-12 w-12' };
const avatarText = { xs: 'text-[10px]', sm: 'text-xs', md: 'text-xs', lg: 'text-base' };

export function Avatar({ initials, avatarUrl, size = 'sm', className = '', onPress }: AvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const body = (
    <View className={`items-center justify-center rounded-full bg-brand-700 ${avatarBox[size]} ${className}`}>
      {avatarUrl && failedUrl !== avatarUrl ? <Image key={avatarUrl} source={{ uri: avatarUrl }} accessibilityLabel="Ảnh đại diện" resizeMode="cover" onError={() => setFailedUrl(avatarUrl)} style={{ width: '100%', height: '100%', borderRadius: 999 }} /> : <Text className={`font-bold text-white ${avatarText[size]}`}>{initials}</Text>}
    </View>
  );
  if (!onPress) return body;
  return <Pressable onPress={onPress}>{body}</Pressable>;
}

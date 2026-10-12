import { Text, View } from 'react-native';
import { Bot, FileCheck2, FileClock, FilePenLine, History, PenLine, UserRound, UserRoundPlus } from 'lucide-react-native';
import type { AuditLog } from '@/lib/audit-logs/types';
import { getAuditActorLabel, getAuditLogPresentation } from '@/lib/audit-logs/presentation';

function eventIcon(action: string) {
  if (action === 'CONTRACT_VERSION_CREATED') return FileClock;
  if (action.startsWith('APPENDIX_')) return FilePenLine;
  if (action === 'SIGNER_ADDED' || action === 'SIGNER_REMOVED') return UserRoundPlus;
  if (action === 'SIGNER_SIGNED') return PenLine;
  if (action === 'FINAL_SIGNED_ARTIFACT_CREATED') return FileCheck2;
  if (action === 'CONTRACT_AI_EXTRACTION_SAVED') return Bot;
  if (action.includes('SIGNING_STARTED')) return FileCheck2;
  if (action.startsWith('CONTRACT_')) return History;
  return UserRound;
}
export function ContractAuditTimeline({ logs }: { logs: AuditLog[] }) {
  return <View accessibilityLabel="Lịch sử hoạt động hợp đồng">
    {logs.map((log, index) => {
      const Icon = eventIcon(log.action);
      const presentation = getAuditLogPresentation(log);
      const date = new Date(log.createdAt);
      return <View key={log.id} className="relative flex-row gap-3">
        {index < logs.length - 1 ? <View className="absolute bottom-0 left-5 top-10 w-px bg-slate-200" /> : null}
        <View className="z-10 h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white"><Icon size={18} color={log.actorType === 'SYSTEM' ? '#64748b' : '#0052cc'} /></View>
        <View className="flex-1 gap-1 pb-6 pt-0.5"><Text className="text-xs font-semibold text-slate-900">{presentation.title}</Text><Text className="text-[11px] text-slate-500">{Number.isFinite(date.getTime()) ? date.toLocaleString('vi-VN') : '—'}</Text><Text className="text-xs leading-5 text-slate-600">{presentation.description}</Text><Text className="mt-1 text-[11px] text-slate-500">Thực hiện bởi <Text className="font-semibold text-slate-700">{getAuditActorLabel(log)}</Text></Text></View>
      </View>;
    })}
  </View>;
}

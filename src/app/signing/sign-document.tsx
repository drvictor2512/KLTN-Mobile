import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Download, FileSignature, Info, Menu, Minus, Plus, Printer, RotateCw, ShieldCheck, Check } from 'lucide-react-native';

import { GuestShell } from '@/components/contracthub/guest-shell';
import { contractVersion, defaultContract, guestSession } from '@/data/mock';
import { goBack, navigate } from '@/lib/navigate';

const toolbarIcons = [RotateCw, Download, Printer];

function PdfPreview() {
  return (
    <View className="overflow-hidden rounded-xl border border-slate-300 bg-slate-800">
      <View className="flex-row items-center justify-between border-b border-slate-700 bg-slate-900 px-2 py-2">
        <View className="flex-row items-center gap-1.5">
          <View className="p-1">
            <Menu size={14} color="#cbd5e1" />
          </View>
          <View className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5">
            <Text className="font-mono text-[11px] text-slate-200">1 / 4</Text>
          </View>
        </View>
        <View className="flex-row items-center gap-1">
          <View className="p-1">
            <Minus size={14} color="#cbd5e1" />
          </View>
          <View className="p-1">
            <Plus size={14} color="#cbd5e1" />
          </View>
          <View className="mx-0.5 h-3 w-px bg-slate-700" />
          {toolbarIcons.map((Icon, index) => (
            <View key={index} className="p-1">
              <Icon size={14} color="#cbd5e1" />
            </View>
          ))}
        </View>
      </View>

      <View className="flex-row gap-2.5 bg-slate-700/60 p-2.5">
        <View className="w-16 items-center gap-1.5">
          <View className="h-[88px] w-16 overflow-hidden rounded border-2 border-blue-500 bg-white p-1">
            <View className="mx-auto mb-1 h-1 w-3/4 rounded-sm bg-slate-800" />
            <View className="gap-0.5">
              <View className="h-0.5 w-full bg-slate-300" />
              <View className="h-0.5 w-5/6 bg-slate-300" />
              <View className="h-0.5 w-full bg-slate-300" />
              <View className="h-0.5 w-4/6 bg-slate-300" />
              <View className="h-0.5 w-full bg-slate-300" />
            </View>
          </View>
          <Text className="font-mono text-[9px] text-slate-300">Trang 1</Text>
          <View className="h-[88px] w-16 overflow-hidden rounded border border-slate-600 bg-white/80 p-1 opacity-70">
            <View className="mt-1 gap-0.5">
              <View className="h-0.5 w-full bg-slate-400" />
              <View className="h-0.5 w-5/6 bg-slate-400" />
              <View className="h-0.5 w-full bg-slate-400" />
            </View>
          </View>
          <Text className="font-mono text-[9px] text-slate-400">Trang 2</Text>
        </View>

        <ScrollView nestedScrollEnabled className="h-52 flex-1 rounded-md bg-white p-3.5">
          <View className="mb-2 items-center border-b border-slate-200 pb-1.5">
            <Text className="text-center text-[9px] font-bold uppercase tracking-wider text-slate-900">
              CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
            </Text>
            <Text className="text-[8px] text-slate-900">Độc lập - Tự do - Hạnh phúc</Text>
            <Text className="mt-1 text-[10px] font-bold text-slate-900">HỢP ĐỒNG MUA BÁN XE</Text>
          </View>
          <View className="gap-1">
            <Text className="text-[9px] font-semibold leading-tight text-slate-900">Bên Bán (sau đây gọi là Bên A):</Text>
            <Text className="text-[9px] leading-tight text-slate-600">Ông/Bà: NGUYỄN VĂN A     Sinh năm: 1985</Text>
            <Text className="text-[9px] leading-tight text-slate-600">CMND/CCCD: 00108500xxxx</Text>
            <Text className="text-[9px] leading-tight text-slate-600">Địa chỉ thường trú: Ba Đình, Hà Nội</Text>
            <Text className="pt-1 text-[9px] font-semibold leading-tight text-slate-900">Bên Mua (sau đây gọi là Bên B):</Text>
            <Text className="text-[9px] leading-tight text-slate-600">Ông/Bà: TRẦN VĂN B     Sinh năm: 1990</Text>
            <Text className="text-[9px] leading-tight text-slate-600">CMND/CCCD: 00109000xxxx</Text>
            <Text className="pt-1 text-[9px] font-semibold leading-tight text-slate-900">Điều 1: Đối tượng của hợp đồng</Text>
            <Text className="text-[9px] leading-tight text-slate-600">
              Bên A đồng ý bán và Bên B đồng ý mua xe máy HONDA mang biển kiểm soát đã đăng ký theo quy định pháp luật...
            </Text>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

export default function SignDocumentScreen() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);

  const pickSignature = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: ['image/png', 'image/jpeg'] });
    if (!result.canceled) setFileName(result.assets[0].name);
  };

  return (
    <GuestShell
      step={2}
      sessionLabel="Phiên khách"
      description="Xác minh danh tính qua OTP và thực hiện ký số trực tuyến an toàn.">
      <View className="gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm">
        <View className="flex-row items-start justify-between gap-2 border-b border-slate-100 pb-3">
          <View className="flex-1 flex-row items-center gap-2.5">
            <View className="rounded-xl bg-blue-50 p-2">
              <FileSignature size={20} color="#2563eb" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold leading-none text-slate-900">Ký hợp đồng</Text>
              <Text className="mt-1 text-[11px] font-medium text-amber-600">Hết hạn: {guestSession.expiresAt}</Text>
            </View>
          </View>
          <View className="flex-row items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5">
            <ShieldCheck size={12} color="#047857" />
            <Text className="text-[10px] font-semibold text-emerald-700">OTP đã xác minh</Text>
          </View>
        </View>

        <View className="gap-2">
          <View className="flex-row items-center justify-between rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1.5">
            <Text className="text-[11px] font-medium text-slate-500">Mã:</Text>
            <Text numberOfLines={1} className="ml-2 flex-1 text-right font-mono text-[10.5px] text-slate-700">
              {guestSession.documentId}
            </Text>
          </View>
          <View className="rounded-xl border border-slate-200 bg-slate-50/50 p-2.5">
            <Text className="text-xs font-bold text-slate-900">{defaultContract.name}</Text>
            <Text className="text-[11px] font-medium tracking-tight text-blue-600">{defaultContract.code}</Text>
            <View className="mt-1 flex-row items-center gap-1 border-t border-slate-200/60 pt-1">
              <Text className="font-mono text-[9px] font-semibold uppercase text-slate-600">SHA-256:</Text>
              <Text numberOfLines={1} className="flex-1 font-mono text-[9px] text-slate-500">
                {contractVersion.sha256}
              </Text>
            </View>
          </View>
        </View>

        <PdfPreview />

        <View className="flex-row items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 p-3">
          <View className="mt-0.5">
            <Info size={16} color="#2563eb" />
          </View>
          <View className="flex-1 gap-1">
            <Text className="text-[11.5px] font-semibold leading-relaxed text-blue-800">
              Chỉ xác nhận khi bạn nhận đúng tài liệu
            </Text>
            <Text className="text-[11px] leading-relaxed text-blue-700/90">
              Phiên này chỉ có quyền ký{' '}
              <Text className="font-bold">
                {defaultContract.code} - {defaultContract.name}
              </Text>
              . Hãy đọc kỹ nội dung file và đối chiếu SHA-256 trước khi tiếp tục.
            </Text>
          </View>
        </View>

        <View className="gap-2 border-t border-slate-100 pt-1">
          <Text className="text-xs font-semibold text-slate-800">
            Ảnh chữ ký <Text className="text-red-500">*</Text>
          </Text>
          <Pressable
            onPress={pickSignature}
            className="flex-row items-center rounded-xl border border-slate-300 bg-slate-50/40 p-1">
            <View className="mr-3 rounded-lg bg-blue-50 px-3 py-2.5">
              <Text className="text-xs font-semibold text-blue-700">Choose file</Text>
            </View>
            <Text numberOfLines={1} className="flex-1 text-xs text-slate-500">
              {fileName ?? 'No file chosen'}
            </Text>
          </Pressable>
          <Text className="text-[10px] text-slate-500">
            Hỗ trợ PNG hoặc JPEG, dung lượng tối đa 5 MiB. Backend lưu và hash chính bytes này.
          </Text>
        </View>

        <View className="gap-2 pt-2">
          <Pressable onPress={() => setAgreed((prev) => !prev)} className="flex-row items-start gap-2.5">
            <View
              className={`mt-0.5 h-4 w-4 items-center justify-center rounded border ${agreed ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'}`}>
              {agreed ? <Check size={12} color="#fff" strokeWidth={3} /> : null}
            </View>
            <Text className="flex-1 text-xs font-medium leading-snug text-slate-700">
              Tôi đồng ý gắn chữ ký này với đúng tài liệu của phiên OTP và ghi nhận bằng chứng xác thực kỹ thuật.
            </Text>
          </Pressable>
          <Text className="pl-6 text-[11px] text-slate-500">Bước tiếp theo sẽ cho bạn kiểm tra lại thông tin trước khi ký.</Text>
        </View>

        <View className="pt-2">
          <Pressable
            onPress={() => navigate('/signing/success')}
            className="flex-row items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 shadow-sm active:opacity-80">
            <FileSignature size={16} color="#fff" />
            <Text className="text-sm font-semibold text-white">Kiểm tra và ký</Text>
          </Pressable>
        </View>

        <View className="items-center gap-2 pt-2">
          <Pressable onPress={() => navigate('/signing/enter-code')} className="py-1">
            <Text className="text-xs font-semibold text-blue-600">Dùng lời mời khác</Text>
          </Pressable>
          <Pressable
            onPress={() => goBack('/signing/verify-otp')}
            className="self-stretch items-center rounded-xl border border-slate-300 bg-white px-3 py-2.5 shadow-sm active:bg-slate-50">
            <Text className="text-xs font-medium text-slate-700">
              Phiên sắp hết hạn? <Text className="font-bold text-blue-600">Xác minh lại OTP</Text>
            </Text>
          </Pressable>
        </View>
      </View>
    </GuestShell>
  );
}

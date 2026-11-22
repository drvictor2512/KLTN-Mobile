import { Text, View } from 'react-native';
import type { PdfSignatureVerification } from '@/lib/digital-signature/types';

function Fact({ label, value }: { label: string; value: boolean | null }) {
  return <View className="flex-row items-start gap-2"><Text className="flex-1 text-xs text-slate-600">{label}</Text><Text className={`text-xs font-semibold ${value === true ? 'text-emerald-700' : value === false ? 'text-rose-600' : 'text-slate-500'}`}>{value === null ? 'Không áp dụng' : value ? 'Đạt' : 'Không đạt'}</Text></View>;
}
function Time({ label, value }: { label: string; value: string | null }) {
  return value ? <Text className="text-xs text-slate-600">{label}: {new Date(value).toLocaleString('vi-VN')}</Text> : null;
}
export function PdfSignatureResults({ report }: { report: PdfSignatureVerification }) {
  const missingRoot = report.trustAnchorAvailable === false;
  const intact = report.parsable && !report.modifiedAfterLastSignature && report.signatures.every(signature => signature.integrityValid);
  const unconfirmed = missingRoot && intact;
  const valid = !missingRoot && report.parsable && report.signatureCount > 0 && report.allSignaturesValid && !report.modifiedAfterLastSignature;
  return <View className="gap-3">
    <Text className="text-sm font-bold text-slate-900">Chữ ký số trong PDF</Text>
    <Text className="text-xs text-slate-500">Kiểm tra trực tiếp chữ ký số và chứng thư do CA nội bộ cấp trong file bạn tải lên.</Text>
    {report.parsable && report.signatureCount > 0 ? <Text className={`text-xs font-semibold ${valid ? 'text-emerald-700' : unconfirmed ? 'text-amber-700' : 'text-rose-600'}`}>{report.signatureCount} chữ ký · {valid ? 'Hợp lệ' : unconfirmed ? 'Chưa xác nhận chứng thư' : 'Có vấn đề'}</Text> : null}
    {missingRoot ? <View accessibilityRole="alert" className="gap-1 rounded-xl border border-amber-200 bg-amber-50 p-3"><Text className="text-xs font-bold text-amber-800">Máy chủ chưa nạp chứng thư gốc CA nội bộ</Text><Text className="text-xs leading-5 text-amber-800">Chưa thể xác nhận chứng thư người ký do cấu hình máy chủ. Đây không phải kết luận file bị sửa. Tính toàn vẹn nội dung và dấu thời gian vẫn được kiểm tra riêng bên dưới. Vui lòng liên hệ quản trị hệ thống.</Text></View> : null}
    {!report.parsable ? <Text accessibilityRole="alert" className="text-xs text-rose-600">Không đọc được cấu trúc PDF. File có thể bị hỏng hoặc đã chỉnh sửa.</Text> : report.signatureCount === 0 ? <Text className="text-xs leading-5 text-slate-500">File không chứa chữ ký số. PDF bằng chứng kiểu cũ chỉ có ảnh chữ ký và trang bằng chứng; hệ thống vẫn đối chiếu hash và blockchain.</Text> : null}
    {report.modifiedAfterLastSignature && report.signatureCount > 0 ? <Text accessibilityRole="alert" className="text-xs leading-5 text-rose-600">Có dữ liệu được ghi thêm sau chữ ký cuối. Các phần đã ký có thể còn nguyên, nhưng file không còn là bản hoàn chỉnh tại thời điểm ký cuối.</Text> : null}
    {report.signatures.map((signature, index) => {
      const name = signature.signerName ?? /CN=([^,]+)/.exec(signature.certificateSubject ?? '')?.[1] ?? 'Không rõ người ký';
      const signatureValid = !missingRoot && signature.integrityValid && signature.chainTrusted;
      const signatureUnconfirmed = missingRoot && signature.integrityValid;
      return <View key={(signature.fieldName ?? 'signature') + index} className="gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <Text className="text-xs font-bold text-slate-800">Chữ ký {index + 1}: {name}</Text>
        <Text className={`text-xs font-semibold ${signatureValid ? 'text-emerald-700' : signatureUnconfirmed ? 'text-amber-700' : 'text-rose-600'}`}>{signatureValid ? 'Hợp lệ' : signatureUnconfirmed ? 'Nội dung nguyên vẹn, chưa xác nhận chứng thư' : 'Không hợp lệ'}</Text>
        {signature.certificateSubject ? <Text selectable className="text-xs text-slate-600">{signature.certificateSubject}</Text> : null}
        <Fact label="Nội dung đã ký còn nguyên vẹn" value={signature.integrityValid} />
        <Fact label={missingRoot ? 'Chưa thể xác nhận chuỗi chứng thư (thiếu CA gốc)' : 'Chuỗi chứng thư CA nội bộ được tin cậy'} value={signature.integrityValid && !missingRoot ? signature.chainTrusted : null} />
        <Fact label={signature.timestampValid === null ? 'Không có dấu thời gian' : 'Dấu thời gian RFC 3161 hợp lệ'} value={signature.timestampValid} />
        <Time label="Thời điểm theo dấu thời gian" value={signature.timestampTime} />
        <Time label="Thời điểm ghi trong chữ ký" value={signature.claimedSigningTime} />
        {signature.certificateSerial ? <Text selectable className="text-xs text-slate-600">Số chứng thư: {signature.certificateSerial}</Text> : null}
        <Text className="text-xs leading-5 text-slate-600">Phạm vi: {signature.coversWholeDocument ? 'toàn bộ file' : index === report.signatures.length - 1 ? 'không phủ phần cuối file (có dữ liệu thêm sau chữ ký)' : 'bản tài liệu tại thời điểm ký; các chữ ký sau được nối thêm'}</Text>
        {signature.error ? <Text selectable className="text-xs text-rose-600">{signature.error}</Text> : null}
      </View>;
    })}
    {report.error ? <Text selectable className="text-xs text-rose-600">{report.error}</Text> : null}
  </View>;
}

export type ContractStatus = 'draft' | 'signed';

export type Contract = {
  id: string;
  code: string;
  name: string;
  status: ContractStatus;
  partner: string;
  updatedAt: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  versions: number;
  appendices: number;
};

export const currentUser = {
  name: 'Trần Thắng',
  initials: 'TT',
  email: 'thangtranvan2512@gmail.com',
  phone: '0987654321',
  memberSince: '4 thg 10, 2026',
  role: 'Người dùng',
};

export const contracts: Contract[] = [
  {
    id: 'mx-xehonda',
    code: 'MX-XEHONDA',
    name: 'Hợp đồng mua xe',
    status: 'draft',
    partner: 'Chưa chọn',
    updatedAt: '4 thg 10, 2026',
    startDate: '01/10/2026',
    endDate: '10/10/2026',
    createdAt: '4 thg 10, 2026',
    versions: 1,
    appendices: 0,
  },
  {
    id: 'tn-2026-10',
    code: 'TN-2026-10',
    name: 'Thuê nhà',
    status: 'signed',
    partner: 'Chưa chọn',
    updatedAt: '4 thg 10, 2026',
    startDate: '01/10/2026',
    endDate: '31/10/2026',
    createdAt: '4 thg 10, 2026',
    versions: 1,
    appendices: 0,
  },
  {
    id: 't-2026-9',
    code: 'T-2026-9',
    name: 'Hợp đồng thuê trọ',
    status: 'signed',
    partner: 'Chưa chọn',
    updatedAt: '19 thg 9, 2026',
    startDate: '01/09/2026',
    endDate: '30/09/2026',
    createdAt: '19 thg 9, 2026',
    versions: 1,
    appendices: 0,
  },
  {
    id: 'tn-1788838177025',
    code: 'TN-1788838177025',
    name: 'Thuê nhà',
    status: 'signed',
    partner: 'Chưa chọn',
    updatedAt: '29 thg 9, 2026',
    startDate: 'Chưa thiết lập',
    endDate: 'Chưa thiết lập',
    createdAt: '29 thg 9, 2026',
    versions: 1,
    appendices: 0,
  },
];

export const defaultContract = contracts[0];

export const findContract = (id?: string) =>
  contracts.find((contract) => contract.id === id) ?? defaultContract;

export const contractVersion = {
  label: 'Phiên bản 1',
  note: 'Không có ghi chú',
  date: '4 thg 10, 2026',
  sha256: '0x460d0f39bd5ca18b1cea9d579582f248f95fdf40ed82911aa796d66e263bad33',
  shaPreview: '0x460d0f39bd5ca18b1cea9d579582...',
};

export const partnerOptions = [
  'Không chọn đối tác',
  'Công ty TNHH Phát triển Phần mềm ABC',
  'Tập đoàn Viễn thông & Công nghệ DEF',
];

export const guestSession = {
  documentId: '0197bb8b-1f6f-447f-89b2-5d62653ba84a',
  expiresAt: '21:24 4 thg 10, 2026',
  otpExpiresAt: '21:19 4 thg 10, 2026.',
  signedAt: '21:15 4 thg 10, 2026',
  testOtp: '8 0 9 3 7 5',
};

import type { LocalizedText } from '../../i18n';

export const hpDischargeMessages = {
  dischargeTitle: {
    vi: 'Xả HP dự trữ',
    en: 'Reserve HP discharge',
    th: 'การใช้ HP สำรอง',
    id: 'Penggunaan cadangan HP',
    zh: '消耗储备 HP',
  },
  optional: {
    vi: 'Tùy chọn',
    en: 'Optional',
    th: 'ไม่บังคับ',
    id: 'Opsional',
    zh: '可选',
  },
  dischargeHp: {
    vi: 'HP cần xả',
    en: 'HP to discharge',
    th: 'HP ที่ต้องใช้',
    id: 'HP yang perlu digunakan',
    zh: '需要消耗的 HP',
  },
  noDischargeNeeded: {
    vi: 'Không cần xả',
    en: 'Not needed',
    th: 'ไม่จำเป็นต้องใช้',
    id: 'Tidak perlu',
    zh: '无需消耗',
  },
} as const satisfies Record<string, LocalizedText>;

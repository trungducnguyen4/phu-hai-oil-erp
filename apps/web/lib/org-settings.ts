import { useEffect, useState } from "react";
import { fetchApi, API_BASE_URL } from "./api";
import { getAccessToken } from "./supabase";

export interface GeneralSettings {
  companyName: string;
  shortBrandName: string;
  taxCode: string;
  address: string;
  workshopAddress: string;
  phone: string;
  bankAccount: string;
  bankAccountNo?: string;
  bankCode?: string;
  bankName?: string;
  bankBranch?: string;
  defaultInvoiceSeries: string;
  directorName: string;
  directorTitle: string;
  chiefAccountantName: string;
  preparerName: string;
  purchasingOfficerName: string;
  accountingCertNo: string;
  accountingFirmName: string;
  targetUnitCostPerKg: number;
  oilDensityKgPerLiter: number;
  targetYieldMinPct: number;
  targetYieldMaxPct: number;
  citRatePct: number;
  nonCashThresholdVnd: number;
  defaultCopraUnitPrice: number;
  defaultHandlingFeeVnd: number;
  defaultProcessingCostPerKgOil: number;
  defaultOverheadCostPerKgOil: number;
  defaultByproductRecoveryPerKg: number;
  updatedAt?: string;
}

export const LOCKED_COMPANY_SETTINGS = {
  companyName: "CÔNG TY TNHH ĐẦU TƯ SẢN XUẤT THƯƠNG MẠI PHÚ HẢI",
  shortBrandName: "PHU HAI TMI CO., LTD",
  taxCode: "0318244505",
  address: "140 Nguyễn Văn Khối, Phường Thông Tây Hội, TP Hồ Chí Minh, Việt Nam",
  workshopAddress: "Thửa đất số 381, tờ bản đồ số 24, Ấp Hưng Hòa Tây, Xã Hưng Nhượng, Tỉnh Vĩnh Long, Việt Nam (CN Vĩnh Long — MST: 0318244505-001)",
  phone: "092 8928 636",
  directorName: "Nguyễn Lâm Thanh Phú",
  directorTitle: "Giám đốc / Người đại diện theo pháp luật"
} as const;

export const DEFAULT_GENERAL_SETTINGS: GeneralSettings = {
  ...LOCKED_COMPANY_SETTINGS,
  bankAccount: "102874920184 — Ngân hàng TMCP Ngoại Thương Việt Nam (Vietcombank) CN Bến Tre",
  bankAccountNo: "102874920184",
  bankCode: "VCB",
  bankName: "Ngân hàng TMCP Ngoại Thương Việt Nam (Vietcombank)",
  bankBranch: "CN Bến Tre",
  defaultInvoiceSeries: "C26TPH",
  chiefAccountantName: "",
  preparerName: "Kế toán tổng hợp",
  purchasingOfficerName: "Phụ trách thu mua xưởng",
  accountingCertNo: "",
  accountingFirmName: "",
  targetUnitCostPerKg: 21500,
  oilDensityKgPerLiter: 0.915,
  targetYieldMinPct: 20,
  targetYieldMaxPct: 23,
  citRatePct: 20,
  nonCashThresholdVnd: 5000000,
  defaultCopraUnitPrice: 4200,
  defaultHandlingFeeVnd: 1000000,
  defaultProcessingCostPerKgOil: 1850,
  defaultOverheadCostPerKgOil: 500,
  defaultByproductRecoveryPerKg: 1200
};

let cachedSettings: GeneralSettings | null = null;
const listeners = new Set<(s: GeneralSettings) => void>();

export async function loadGeneralSettings(force = false): Promise<GeneralSettings> {
  if (!force && cachedSettings) return cachedSettings;
  try {
    const res = await fetchApi<GeneralSettings>("/system/settings");
    cachedSettings = { ...DEFAULT_GENERAL_SETTINGS, ...res, ...LOCKED_COMPANY_SETTINGS };
    listeners.forEach((fn) => fn(cachedSettings!));
    return cachedSettings;
  } catch {
    return cachedSettings ?? DEFAULT_GENERAL_SETTINGS;
  }
}

export async function saveGeneralSettings(input: Partial<GeneralSettings>): Promise<GeneralSettings> {
  const token = await getAccessToken();
  const response = await fetch(`${API_BASE_URL}/system/settings`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify(input)
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message || `Không thể lưu cấu hình (${response.status})`);
  }
  const saved = (await response.json()) as GeneralSettings;
  cachedSettings = { ...DEFAULT_GENERAL_SETTINGS, ...saved };
  listeners.forEach((fn) => fn(cachedSettings!));
  return cachedSettings;
}

export function useGeneralSettings(): GeneralSettings {
  const [settings, setSettings] = useState<GeneralSettings>(cachedSettings ?? DEFAULT_GENERAL_SETTINGS);

  useEffect(() => {
    listeners.add(setSettings);
    void loadGeneralSettings().then(setSettings);
    return () => {
      listeners.delete(setSettings);
    };
  }, []);

  return settings;
}

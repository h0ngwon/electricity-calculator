// 전기세 계산기 타입 정의

export interface UsageData {
  unit1: number;
  unit2: number;
  unit3: number;
  unit4: number;
}

export interface TvFeeConfig {
  unit1: boolean;
  unit2: boolean;
  unit3: boolean;
  unit4: boolean;
}

export interface MonthlyData {
  previousMonth: UsageData;
  currentMonth: UsageData;
  totalCost: number;
  tvFeeConfig?: TvFeeConfig;
}

export interface CalculationResult {
  unit1Cost: number;
  unit2Cost: number;
  unit3Cost: number;
  unit4Cost: number;
  unit1Usage: number;
  unit2Usage: number;
  unit3Usage: number;
  unit4Usage: number;
  totalUsage: number;
  adjustmentPerUnit: number;
  // 각 호수의 TV 수신료 포함 여부를 결과에도 포함 (UI 표시용)
  tvFeeIncluded: TvFeeConfig;
}

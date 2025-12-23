// 전기세 계산기 타입 정의

export interface UsageData {
  unit1: number;
  unit2: number;
  unit3: number;
  unit4: number;
}

export interface MonthlyData {
  previousMonth: UsageData;
  currentMonth: UsageData;
  totalCost: number;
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
}

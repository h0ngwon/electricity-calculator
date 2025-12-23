// 전기세 계산 로직

import { CalculationResult, UsageData } from './types';

const TV_COST = 2500; // 4호 TV 사용료


/**
 * 전기세 계산
 * 
 * 공식: 각 호수 요금 = 총 비용 × (각 호수 사용량 / 총 전기 사용량)
 * 
 * 조정 처리:
 * - 각 호수 사용량의 합과 총 전기 사용량의 차이를 4로 나눠서 각 호수에 빼거나 더함
 */
export const calculateElectricityCost = (
  unitUsages: UsageData,
  totalUsage: number,
  totalCost: number
): CalculationResult => {
  // 1. 각 호수 사용량의 합 계산
  const sumOfUnitUsages = unitUsages.unit1 + unitUsages.unit2 + unitUsages.unit3 + unitUsages.unit4;
  
  // 2. 총 전기 사용량이 0이거나 음수인 경우 처리
  if (totalUsage <= 0) {
    return {
      unit1Cost: 0,
      unit2Cost: 0,
      unit3Cost: 0,
      unit4Cost: TV_COST,
      unit1Usage: unitUsages.unit1,
      unit2Usage: unitUsages.unit2,
      unit3Usage: unitUsages.unit3,
      unit4Usage: unitUsages.unit4,
      totalUsage,
      adjustmentPerUnit: 0,
    };
  }
  
  // 3. 기본 비용 분배 (총 전기 사용량 기준)
  const unit1Cost = (totalCost * unitUsages.unit1) / totalUsage;
  const unit2Cost = (totalCost * unitUsages.unit2) / totalUsage;
  const unit3Cost = (totalCost * unitUsages.unit3) / totalUsage;
  const unit4Cost = (totalCost * unitUsages.unit4) / totalUsage;
  
  // 4. 차이 계산: 총 전기 사용량 - 각 호수 사용량의 합
  const difference = totalUsage - sumOfUnitUsages;
  
  // 5. 차이를 4로 나눠서 각 호수에 조정
  const adjustmentPerUnit = (totalCost * difference / totalUsage) / 4;
  
  // 6. 조정된 최종 비용 계산
  let finalUnit1Cost = unit1Cost + adjustmentPerUnit;
  let finalUnit2Cost = unit2Cost + adjustmentPerUnit;
  let finalUnit3Cost = unit3Cost + adjustmentPerUnit;
  let finalUnit4Cost = unit4Cost + adjustmentPerUnit + TV_COST; // 4호에 TV 사용료 추가
  
  // 7. 음수 방지
  finalUnit1Cost = Math.max(0, finalUnit1Cost);
  finalUnit2Cost = Math.max(0, finalUnit2Cost);
  finalUnit3Cost = Math.max(0, finalUnit3Cost);
  finalUnit4Cost = Math.max(TV_COST, finalUnit4Cost);
  
  return {
    unit1Cost: Math.round(finalUnit1Cost),
    unit2Cost: Math.round(finalUnit2Cost),
    unit3Cost: Math.round(finalUnit3Cost),
    unit4Cost: Math.round(finalUnit4Cost),
    unit1Usage: unitUsages.unit1,
    unit2Usage: unitUsages.unit2,
    unit3Usage: unitUsages.unit3,
    unit4Usage: unitUsages.unit4,
    totalUsage,
    adjustmentPerUnit: Math.round(adjustmentPerUnit),
  };
};

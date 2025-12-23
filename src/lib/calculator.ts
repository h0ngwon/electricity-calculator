// 전기세 계산 로직

import { CalculationResult, TvFeeConfig, UsageData } from './types';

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
  totalCost: number,
  tvFeeConfig: TvFeeConfig = { unit1: false, unit2: false, unit3: false, unit4: true } // 기본값: 4호만 포함
): CalculationResult => {
  // 1. 각 호수 사용량의 합 계산
  const sumOfUnitUsages = unitUsages.unit1 + unitUsages.unit2 + unitUsages.unit3 + unitUsages.unit4;
  
  // 2. 총 전기 사용량이 0이거나 음수인 경우 처리
  if (totalUsage <= 0) {
    return {
      unit1Cost: tvFeeConfig.unit1 ? TV_COST : 0,
      unit2Cost: tvFeeConfig.unit2 ? TV_COST : 0,
      unit3Cost: tvFeeConfig.unit3 ? TV_COST : 0,
      unit4Cost: tvFeeConfig.unit4 ? TV_COST : 0,
      unit1Usage: unitUsages.unit1,
      unit2Usage: unitUsages.unit2,
      unit3Usage: unitUsages.unit3,
      unit4Usage: unitUsages.unit4,
      totalUsage,
      adjustmentPerUnit: 0,
      tvFeeIncluded: tvFeeConfig,
    };
  }
  
  // 3. TV 수신료 총액 계산
  let totalTvFees = 0;
  if (tvFeeConfig.unit1) totalTvFees += TV_COST;
  if (tvFeeConfig.unit2) totalTvFees += TV_COST;
  if (tvFeeConfig.unit3) totalTvFees += TV_COST;
  if (tvFeeConfig.unit4) totalTvFees += TV_COST;

  // 4. 순수 전기요금 계산 (총 비용 - TV 수신료)
  const electricityCost = totalCost - totalTvFees;

  // 5. 기본 비용 분배 (총 전기 사용량 기준, 순수 전기요금으로 계산)
  const unit1Cost = (electricityCost * unitUsages.unit1) / totalUsage;
  const unit2Cost = (electricityCost * unitUsages.unit2) / totalUsage;
  const unit3Cost = (electricityCost * unitUsages.unit3) / totalUsage;
  const unit4Cost = (electricityCost * unitUsages.unit4) / totalUsage;
  
  // 6. 차이 계산: 총 전기 사용량 - 각 호수 사용량의 합
  const difference = totalUsage - sumOfUnitUsages;
  
  // 7. 차이를 4로 나눠서 각 호수에 조정 (순수 전기요금 기준으로 계산)
  const adjustmentPerUnit = (electricityCost * difference / totalUsage) / 4;
  
  // 8. 조정된 최종 비용 계산 (TV 수신료 다시 포함)
  let finalUnit1Cost = unit1Cost + adjustmentPerUnit + (tvFeeConfig.unit1 ? TV_COST : 0);
  let finalUnit2Cost = unit2Cost + adjustmentPerUnit + (tvFeeConfig.unit2 ? TV_COST : 0);
  let finalUnit3Cost = unit3Cost + adjustmentPerUnit + (tvFeeConfig.unit3 ? TV_COST : 0);
  let finalUnit4Cost = unit4Cost + adjustmentPerUnit + (tvFeeConfig.unit4 ? TV_COST : 0);
  
  // 7. 음수 방지 (TV 수신료는 최소값으로 보장)
  finalUnit1Cost = Math.max(tvFeeConfig.unit1 ? TV_COST : 0, finalUnit1Cost);
  finalUnit2Cost = Math.max(tvFeeConfig.unit2 ? TV_COST : 0, finalUnit2Cost);
  finalUnit3Cost = Math.max(tvFeeConfig.unit3 ? TV_COST : 0, finalUnit3Cost);
  finalUnit4Cost = Math.max(tvFeeConfig.unit4 ? TV_COST : 0, finalUnit4Cost);
  
  // 8. 1원 단위 반올림 (10원 단위로 맞춤)
  let rUnit1Cost = Math.round(finalUnit1Cost / 10) * 10;
  let rUnit2Cost = Math.round(finalUnit2Cost / 10) * 10;
  let rUnit3Cost = Math.round(finalUnit3Cost / 10) * 10;
  let rUnit4Cost = Math.round(finalUnit4Cost / 10) * 10;
  
  // 9. 총액 보정 (반올림으로 인한 오차 조정)
  const currentTotal = rUnit1Cost + rUnit2Cost + rUnit3Cost + rUnit4Cost;
  const costDiff = totalCost - currentTotal;
  
  if (costDiff !== 0) {
    // 가장 비용이 큰 곳에 오차를 반영하여 총액을 맞춤 (또는 4호)
    const costs = [
      { id: 'unit1', val: rUnit1Cost },
      { id: 'unit2', val: rUnit2Cost },
      { id: 'unit3', val: rUnit3Cost },
      { id: 'unit4', val: rUnit4Cost }
    ];
    
    // 비용 내림차순 정렬
    costs.sort((a, b) => b.val - a.val);
    
    // 가장 비용이 큰 유닛 찾기
    const targetId = costs[0].id;
    
    if (targetId === 'unit1') rUnit1Cost += costDiff;
    else if (targetId === 'unit2') rUnit2Cost += costDiff;
    else if (targetId === 'unit3') rUnit3Cost += costDiff;
    else rUnit4Cost += costDiff;
  }

  return {
    unit1Cost: rUnit1Cost,
    unit2Cost: rUnit2Cost,
    unit3Cost: rUnit3Cost,
    unit4Cost: rUnit4Cost,
    unit1Usage: unitUsages.unit1,
    unit2Usage: unitUsages.unit2,
    unit3Usage: unitUsages.unit3,
    unit4Usage: unitUsages.unit4,
    totalUsage,
    adjustmentPerUnit: Math.round(adjustmentPerUnit),
    tvFeeIncluded: tvFeeConfig,
  };
};

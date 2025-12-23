'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { calculateElectricityCost } from '@/lib/calculator';
import { loadFromLocalStorage, saveToLocalStorage } from '@/lib/storage';
import { CalculationResult, TvFeeConfig, UsageData } from '@/lib/types';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Slide, ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


type InputValue = number | '';

interface InputUsageData {
  unit1: InputValue;
  unit2: InputValue;
  unit3: InputValue;
  unit4: InputValue;
}

export default function ElectricityCalculator() {
  // 클라이언트 마운트 상태 (hydration mismatch 방지)
  const [mounted, setMounted] = useState(false);

  // 각 호수의 저번달 사용량
  const [previousMonth, setPreviousMonth] = useState<InputUsageData>({
    unit1: 0,
    unit2: 0,
    unit3: 0,
    unit4: 0,
  });

  // 각 호수의 이번달 사용량 (지침)
  const [currentMonth, setCurrentMonth] = useState<InputUsageData>({
    unit1: 0,
    unit2: 0,
    unit3: 0,
    unit4: 0,
  });
  
  // TV 수신료 포함 여부
  const [tvFeeConfig, setTvFeeConfig] = useState<TvFeeConfig>({
    unit1: false,
    unit2: false,
    unit3: false,
    unit4: true, // 기본값: 4호만 포함
  });

  // 총 청구 비용
  const [totalCost, setTotalCost] = useState<InputValue>(0);

  // 총 전기 사용량 (고지서상)
  const [billTotalUsage, setBillTotalUsage] = useState<InputValue>(0);

  // 계산 결과
  const [result, setResult] = useState<CalculationResult | null>(null);

  // 클라이언트 마운트 처리
  useEffect(() => {
    setMounted(true);
  }, []);

  // 로컬스토리지에서 데이터 로드 (클라이언트에서만)
  useEffect(() => {
    if (!mounted) return;
    
    const savedData = loadFromLocalStorage();
    if (savedData) {
      setPreviousMonth(savedData.previousMonth);
      setCurrentMonth(savedData.currentMonth);
      setTotalCost(savedData.totalCost);
      // 저장된 데이터 구조에 billTotalUsage가 없다면 0으로 초기화
      // @ts-ignore
      setBillTotalUsage(savedData.billTotalUsage || 0);
      
      if (savedData.tvFeeConfig) {
        setTvFeeConfig(savedData.tvFeeConfig);
      }
    }
  }, [mounted]);

  // TV 수신료 토글 핸들러
  const handleToggleTvFee = (unit: keyof TvFeeConfig) => {
    setTvFeeConfig(prev => ({ ...prev, [unit]: !prev[unit] }));
  };

  // 저번달 입력값 변경 핸들러
  const handlePreviousMonthChange = (unit: keyof UsageData, value: string) => {
    const val = value === '' ? '' : parseFloat(value);
    setPreviousMonth((prev) => ({ ...prev, [unit]: isNaN(val as number) && val !== '' ? 0 : val }));
  };

  // 이번달 입력값 변경 핸들러
  const handleCurrentMonthChange = (unit: keyof UsageData, value: string) => {
    const val = value === '' ? '' : parseFloat(value);
    setCurrentMonth((prev) => ({ ...prev, [unit]: isNaN(val as number) && val !== '' ? 0 : val }));
  };

  // 계산 실행
  const handleCalculate = () => {
    // 각 호수의 실제 사용량 계산 (이번달 - 저번달)
    const usageData: UsageData = {
      unit1: Number(currentMonth.unit1) - Number(previousMonth.unit1),
      unit2: Number(currentMonth.unit2) - Number(previousMonth.unit2),
      unit3: Number(currentMonth.unit3) - Number(previousMonth.unit3),
      unit4: Number(currentMonth.unit4) - Number(previousMonth.unit4),
    };

    const calculationResult = calculateElectricityCost(usageData, Number(billTotalUsage), Number(totalCost), tvFeeConfig);
    setResult(calculationResult);

    // 로컬스토리지에 저장
    handleSave(false); // 저장 메시지 중복 방지

    toast.success('전기세 계산이 완료되었습니다!', {
      icon: <span>⚡</span>,
      style: {
        background: 'rgba(30, 41, 59, 0.8)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(139, 92, 246, 0.3)',
        color: '#f1f5f9',
      },
      progressClassName: 'bg-gradient-to-r from-violet-500 to-pink-500'
    });
  };

  // 로컬스토리지에 저장
  const handleSave = (showToast = true) => {
    const dataToSave = {
      previousMonth: {
        unit1: Number(previousMonth.unit1),
        unit2: Number(previousMonth.unit2),
        unit3: Number(previousMonth.unit3),
        unit4: Number(previousMonth.unit4),
      },
      currentMonth: {
        unit1: Number(currentMonth.unit1),
        unit2: Number(currentMonth.unit2),
        unit3: Number(currentMonth.unit3),
        unit4: Number(currentMonth.unit4),
      },
      totalCost: Number(totalCost),
      billTotalUsage: Number(billTotalUsage), // 총 사용량도 저장
      tvFeeConfig,
    };
    
    saveToLocalStorage(dataToSave as any);

    if (showToast) {
      toast.info('데이터가 안전하게 저장되었습니다.', {
        icon: <span>💾</span>,
        style: {
          background: 'rgba(30, 41, 59, 0.8)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          color: '#f1f5f9',
        },
        progressClassName: 'bg-blue-500'
      });
    }
  };

  // 이번달 → 저번달 이전 (월 넘김)
  const handleMoveToNextMonth = () => {
    if (!window.confirm('정말로 이번 달 데이터를 마감하고 다음 달로 넘어가시겠습니까?\n현재 입력된 데이터가 초기화됩니다.')) {
      return;
    }

    // 이번달 사용량을 저번달로 복사
    setPreviousMonth(currentMonth);
    // 이번달 사용량 초기화
    setCurrentMonth({ unit1: 0, unit2: 0, unit3: 0, unit4: 0 });
    // 총 사용량 초기화
    setBillTotalUsage(0);
    // 계산 결과 초기화
    setResult(null);
    
    // 로컬스토리지에 저장 (현재 입력 상태를 숫자로 변환하여 저장)
    saveToLocalStorage({
      previousMonth: {
        unit1: Number(currentMonth.unit1),
        unit2: Number(currentMonth.unit2),
        unit3: Number(currentMonth.unit3),
        unit4: Number(currentMonth.unit4),
      },
      currentMonth: { unit1: 0, unit2: 0, unit3: 0, unit4: 0 },
      totalCost: Number(totalCost),
      billTotalUsage: 0,
      tvFeeConfig, // TV 수신료 설정 유지
    } as any);

    toast.warning('다음 달로 이동되었습니다. 이번 달 지침이 저번 달로 이관되었습니다.', {
      icon: <span>📅</span>,
      style: {
        background: 'rgba(30, 41, 59, 0.8)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(16, 185, 129, 0.3)',
        color: '#f1f5f9',
      },
      progressClassName: 'bg-emerald-500'
    });
  };

  // 데이터 초기화
  const handleReset = () => {
    if (!window.confirm('입력된 모든 데이터를 초기화하시겠습니까?')) {
      return;
    }
    setPreviousMonth({ unit1: 0, unit2: 0, unit3: 0, unit4: 0 });
    setCurrentMonth({ unit1: 0, unit2: 0, unit3: 0, unit4: 0 });
    setTotalCost(0);
    setBillTotalUsage(0);
    setResult(null);
    setTvFeeConfig({ unit1: false, unit2: false, unit3: false, unit4: true }); // 기본값으로 복귀
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4 sm:px-6 lg:px-8">
      <ToastContainer
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
        transition={Slide}
      />
      <div className="max-w-7xl mx-auto">
        {/* 헤더 */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent mb-4">
            전기세 계산기
          </h1>
          <p className="text-slate-300 text-lg">
            4개 호수의 전기세를 정확하게 계산하고 분배하세요
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* 입력 섹션 */}
          <div className="space-y-6">
            {/* TV 수신료 설정 */}
            <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-2xl text-slate-100">TV 수신료 설정</CardTitle>
                <CardDescription className="text-slate-400">TV 수신료(2,500원)를 포함할 호수를 선택하세요</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {(['unit1', 'unit2', 'unit3', 'unit4'] as const).map((unit, idx) => (
                  <label 
                    key={unit} 
                    className="flex items-center space-x-2 bg-slate-700/30 p-3 rounded-lg border border-slate-700 cursor-pointer hover:bg-slate-700/50 transition-colors"
                  >
                    <Checkbox 
                      id={`tv-${unit}`} 
                      checked={tvFeeConfig[unit]}
                      onCheckedChange={() => handleToggleTvFee(unit)}
                      className="border-slate-500 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                    />
                    <span className="text-slate-200 text-sm font-medium select-none">
                      {idx + 1}호
                    </span>
                  </label>
                ))}
              </CardContent>
            </Card>

            {/* 저번달 사용량 */}
            <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-2xl text-slate-100">저번달 사용량 (지침)</CardTitle>
                <CardDescription className="text-slate-400">각 호수의 저번달 계량기 지침을 입력하세요</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                {(['unit1', 'unit2', 'unit3', 'unit4'] as const).map((unit, idx) => (
                  <div key={unit} className="space-y-2">
                    <Label htmlFor={`prev-${unit}`} className="text-slate-200 text-sm font-medium">
                      {idx + 1}호
                    </Label>
                    <Input
                      id={`prev-${unit}`}
                      type="number"
                      value={previousMonth[unit]}
                      onChange={(e) => handlePreviousMonthChange(unit, e.target.value)}
                      className="bg-slate-700/50 border-slate-600 text-slate-100 focus:ring-purple-500 focus:border-purple-500"
                      placeholder="0"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* 이번달 사용량 */}
            <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-2xl text-slate-100">이번달 사용량 (지침)</CardTitle>
                <CardDescription className="text-slate-400">각 호수의 이번달 계량기 지침을 입력하세요</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                {(['unit1', 'unit2', 'unit3', 'unit4'] as const).map((unit, idx) => (
                  <div key={unit} className="space-y-2">
                    <Label htmlFor={`curr-${unit}`} className="text-slate-200 text-sm font-medium">
                      {idx + 1}호
                    </Label>
                    <Input
                      id={`curr-${unit}`}
                      type="number"
                      value={currentMonth[unit]}
                      onChange={(e) => handleCurrentMonthChange(unit, e.target.value)}
                      className="bg-slate-700/50 border-slate-600 text-slate-100 focus:ring-purple-500 focus:border-purple-500"
                      placeholder="0"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* 총 청구 비용 및 총 사용량 */}
            <Card className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 border-purple-700 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-2xl text-slate-100">청구서 정보</CardTitle>
                <CardDescription className="text-slate-300">이번달 청구서에 적힌 총 비용과 총 사용량을 입력하세요</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="total-cost" className="text-slate-200">총 청구 비용 (원)</Label>
                  <Input
                    id="total-cost"
                    type="number"
                    value={totalCost}
                    onChange={(e) => {
                      const val = e.target.value === '' ? '' : parseFloat(e.target.value);
                      setTotalCost(isNaN(val as number) && val !== '' ? 0 : val);
                    }}
                    className="bg-slate-700/50 border-purple-600 text-slate-100 text-xl font-semibold focus:ring-purple-400 focus:border-purple-400"
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="total-usage" className="text-slate-200">총 전기 사용량 (kWh)</Label>
                  <Input
                    id="total-usage"
                    type="number"
                    value={billTotalUsage}
                    onChange={(e) => {
                      const val = e.target.value === '' ? '' : parseFloat(e.target.value);
                      setBillTotalUsage(isNaN(val as number) && val !== '' ? 0 : val);
                    }}
                    className="bg-slate-700/50 border-purple-600 text-slate-100 text-xl font-semibold focus:ring-purple-400 focus:border-purple-400"
                    placeholder="0"
                  />
                </div>
              </CardContent>
            </Card>

            {/* 버튼 */}
            <div className="space-y-4">
              {/* 계산 및 초기화 */}
              <div className="flex gap-4">
                <Button
                  onClick={handleCalculate}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-6 text-lg shadow-lg shadow-purple-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/60"
                >
                  계산하기
                </Button>
                <Button
                  onClick={handleReset}
                  variant="outline"
                  className="bg-slate-700/50 border-slate-600 text-slate-200 hover:bg-slate-600/50 py-6 px-8"
                >
                  초기화
                </Button>
              </div>

              {/* 저장 및 월 이전 */}
              <div className="flex gap-4">
                <Button
                  onClick={() => handleSave(true)}
                  variant="outline"
                  className="flex-1 bg-blue-900/30 border-blue-700 text-blue-300 hover:bg-blue-800/40 hover:text-blue-200 py-6 font-medium"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                  저장
                </Button>
                <Button
                  onClick={handleMoveToNextMonth}
                  variant="outline"
                  className="flex-1 bg-green-900/30 border-green-700 text-green-300 hover:bg-green-800/40 hover:text-green-200 py-6 font-medium"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                  </svg>
                  다음 달로 이동
                </Button>
              </div>
            </div>
          </div>

          {/* 결과 섹션 */}
          <div className="space-y-6">
            {result ? (
              <>
                {/* 사용량 정보 */}
                <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-2xl text-slate-100">사용량 분석</CardTitle>
                    <CardDescription className="text-slate-400">각 호수별 이번달 실제 사용량 (지침 차이)</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {(['unit1', 'unit2', 'unit3', 'unit4'] as const).map((unit, idx) => {
                      const usage = result[`${unit}Usage` as keyof Pick<CalculationResult, 'unit1Usage' | 'unit2Usage' | 'unit3Usage' | 'unit4Usage'>];
                      // 총 사용량 대비 비율 (사용량이 0일 경우 0%)
                      const percentage = result.totalUsage > 0 ? (usage / result.totalUsage) * 100 : 0;
                      
                      return (
                        <div key={unit} className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-slate-200 font-medium">{idx + 1}호</span>
                            <span className="text-purple-400 font-semibold">{usage.toLocaleString()} kWh ({Math.max(0, percentage).toFixed(1)}%)</span>
                          </div>
                          <div className="w-full bg-slate-700 rounded-full h-2.5 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-purple-500 to-pink-500 h-2.5 rounded-full transition-all duration-500"
                              style={{ width: `${Math.max(0, percentage)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                    <div className="pt-4 border-t border-slate-700 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-300 text-sm">각 호수 사용량 합계</span>
                        <span className="text-slate-300 text-sm font-medium">
                          {(result.unit1Usage + result.unit2Usage + result.unit3Usage + result.unit4Usage).toLocaleString()} kWh
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-lg">
                        <span className="text-slate-100 font-semibold">고지서 총 사용량</span>
                        <span className="text-purple-300 font-bold">{result.totalUsage.toLocaleString()} kWh</span>
                      </div>
                      {(() => {
                        const diff = result.totalUsage - (result.unit1Usage + result.unit2Usage + result.unit3Usage + result.unit4Usage);
                        if (diff === 0) return null;

                        const isDeficit = diff > 0; // 검침량 부족 (공동 전기 등)
                        
                        return (
                          <div className={`flex items-center justify-end gap-1.5 text-sm ${isDeficit ? 'text-orange-400' : 'text-emerald-400'}`}>
                            {isDeficit ? (
                              <>
                                <AlertTriangle className="w-4 h-4" />
                                <span>측정량 부족 ({diff.toLocaleString()} kWh)</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span>측정량 초과 ({Math.abs(diff).toLocaleString()} kWh)</span>
                              </>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </CardContent>
                </Card>

                {/* 비용 분배 */}
                <Card className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 border-purple-700 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-2xl text-slate-100">비용 분배 결과</CardTitle>
                    <CardDescription className="text-slate-300">각 호수별 납부해야 할 금액</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {(['unit1', 'unit2', 'unit3', 'unit4'] as const).map((unit, idx) => {
                      const cost = result[`${unit}Cost` as keyof Pick<CalculationResult, 'unit1Cost' | 'unit2Cost' | 'unit3Cost' | 'unit4Cost'>];
                      const hasTvFee = result.tvFeeIncluded[unit];
                      
                      return (
                        <div key={unit} className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-slate-200 text-lg font-semibold">{idx + 1}호</span>
                            <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                              ₩{cost.toLocaleString()}
                            </span>
                          </div>
                          {hasTvFee && (
                            <div className="text-xs text-pink-400 flex items-center gap-1">
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                              </svg>
                              TV 사용료 2,500원 포함
                            </div>
                          )}
                        </div>
                      );
                    })}
                    
                    <div className="bg-gradient-to-r from-purple-800/50 to-pink-800/50 rounded-lg p-4 border border-purple-600 mt-6">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-100 text-xl font-bold">오차 조정 후 총계</span>
                        <span className="text-3xl font-bold text-purple-300">
                          ₩{(result.unit1Cost + result.unit2Cost + result.unit3Cost + result.unit4Cost).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {result.adjustmentPerUnit !== 0 && (
                      <div className="text-sm text-slate-400 text-center pt-2">
                        사용량 오차 조정: 각 호수당 {result.adjustmentPerUnit > 0 ? '+' : ''}{result.adjustmentPerUnit.toLocaleString()}원
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm h-full flex items-center justify-center">
                <CardContent className="text-center py-12">
                  <div className="mb-4">
                    <svg className="w-24 h-24 mx-auto text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-slate-300 mb-2">계산 결과가 없습니다</h3>
                  <p className="text-slate-500">
                    저번달/이번달 지침과 청구서 정보를 입력한 후<br />
                    계산하기 버튼을 눌러주세요
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* 푸터 */}
        <div className="mt-12 text-center text-slate-500 text-sm">
          <p>데이터는 브라우저 로컬스토리지에 자동 저장됩니다</p>
        </div>
      </div>
    </div>
  );
}

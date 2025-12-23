// 로컬스토리지 관리 유틸리티

import { MonthlyData } from './types';

const STORAGE_KEY = 'electricity-calculator-data';

export const saveToLocalStorage = (data: MonthlyData): void => {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('로컬스토리지 저장 실패:', error);
    }
  }
};

export const loadFromLocalStorage = (): MonthlyData | null => {
  if (typeof window !== 'undefined') {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('로컬스토리지 로드 실패:', error);
    }
  }
  return null;
};

export const clearLocalStorage = (): void => {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('로컬스토리지 삭제 실패:', error);
    }
  }
};

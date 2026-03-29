// Estimation, Validation, OCR engines

import type { ExpenseEntry, Expense, OcrResult } from './store';

// ============ ESTIMATION ENGINE ============
interface EstimationInput {
  fromCity: string;
  toCity: string;
  travelMode: 'train' | 'cab' | 'flight';
  days: number;
}

interface EstimationOutput {
  travelCost: number;
  foodCost: number;
  stayCost: number;
  totalEstimatedCost: number;
  distanceKm: number;
}

// Simple city distance map (km) - expandable
const cityDistances: Record<string, Record<string, number>> = {
  pune: { mumbai: 150, delhi: 1400, bangalore: 840, chennai: 1170, hyderabad: 560, kolkata: 1850, ahmedabad: 660, jaipur: 1200, goa: 460 },
  mumbai: { pune: 150, delhi: 1400, bangalore: 980, chennai: 1330, hyderabad: 710, kolkata: 2000, ahmedabad: 530, jaipur: 1160, goa: 590 },
  delhi: { pune: 1400, mumbai: 1400, bangalore: 2150, chennai: 2180, hyderabad: 1500, kolkata: 1500, ahmedabad: 940, jaipur: 280, goa: 1870 },
  bangalore: { pune: 840, mumbai: 980, delhi: 2150, chennai: 350, hyderabad: 570, kolkata: 1870, ahmedabad: 1500, jaipur: 1900, goa: 560 },
  chennai: { pune: 1170, mumbai: 1330, delhi: 2180, bangalore: 350, hyderabad: 630, kolkata: 1660, ahmedabad: 1850, jaipur: 2000, goa: 880 },
  hyderabad: { pune: 560, mumbai: 710, delhi: 1500, bangalore: 570, chennai: 630, kolkata: 1490, ahmedabad: 1100, jaipur: 1380, goa: 660 },
  kolkata: { pune: 1850, mumbai: 2000, delhi: 1500, bangalore: 1870, chennai: 1660, hyderabad: 1490, ahmedabad: 1870, jaipur: 1500, goa: 1900 },
  ahmedabad: { pune: 660, mumbai: 530, delhi: 940, bangalore: 1500, chennai: 1850, hyderabad: 1100, kolkata: 1870, jaipur: 660, goa: 950 },
  jaipur: { pune: 1200, mumbai: 1160, delhi: 280, bangalore: 1900, chennai: 2000, hyderabad: 1380, kolkata: 1500, ahmedabad: 660, goa: 1600 },
  goa: { pune: 460, mumbai: 590, delhi: 1870, bangalore: 560, chennai: 880, hyderabad: 660, kolkata: 1900, ahmedabad: 950, jaipur: 1600 },
};

const getDistance = (from: string, to: string): number => {
  const f = from.toLowerCase().trim();
  const t = to.toLowerCase().trim();
  return cityDistances[f]?.[t] || cityDistances[t]?.[f] || Math.floor(Math.random() * 1000 + 200);
};

export const estimateCost = (input: EstimationInput): EstimationOutput => {
  const dist = getDistance(input.fromCity, input.toCity);
  let travelCost = 0;
  switch (input.travelMode) {
    case 'train': travelCost = dist * 1.25; break;
    case 'cab': travelCost = dist * 12.5; break;
    case 'flight': travelCost = dist * 4.5 + 2000; break;
  }
  const foodCost = 300 * input.days;
  const stayCost = 1000 * Math.max(0, input.days - 1);
  return { travelCost: Math.round(travelCost), foodCost, stayCost, totalEstimatedCost: Math.round(travelCost + foodCost + stayCost), distanceKm: dist };
};

// ============ VALIDATION ENGINE ============
interface ValidationResult {
  isDuplicate: boolean;
  isMismatch: boolean;
  authenticityScore: number;
  remarks: string;
}

export const validateExpense = (expense: Expense, allExpenses: Expense[]): ValidationResult => {
  let score = 100;
  const remarks: string[] = [];
  let isDuplicate = false;
  let isMismatch = false;

  // Duplicate detection
  const otherExpenses = allExpenses.filter(e => e.id !== expense.id && e.employeeId === expense.employeeId);
  for (const entry of expense.entries) {
    for (const other of otherExpenses) {
      for (const oe of other.entries) {
        if (entry.date === oe.date && entry.fromLocation === oe.fromLocation && entry.toLocation === oe.toLocation && Math.abs(entry.amount - oe.amount) < 50) {
          isDuplicate = true;
          score -= 30;
          remarks.push(`Possible duplicate: similar entry found on ${entry.date}`);
        }
      }
    }
  }

  // Claimed vs estimated comparison
  if (expense.estimatedTotal && expense.totalAmount > expense.estimatedTotal * 1.5) {
    score -= 25;
    isMismatch = true;
    remarks.push(`Claimed ₹${expense.totalAmount} exceeds estimate ₹${expense.estimatedTotal} by >50%`);
  }

  // OCR mismatch check
  for (const entry of expense.entries) {
    if (entry.ocrData) {
      if (Math.abs(entry.ocrData.amount - entry.amount) > entry.amount * 0.1) {
        score -= 15;
        isMismatch = true;
        remarks.push(`OCR amount (₹${entry.ocrData.amount}) differs from claimed (₹${entry.amount})`);
      }
    }
  }

  // Amount reasonableness
  for (const entry of expense.entries) {
    if (entry.type === 'food' && entry.amount > 5000) { score -= 10; remarks.push('Unusually high food expense'); }
    if (entry.type === 'stay' && entry.amount > 10000) { score -= 5; remarks.push('High stay expense - verify'); }
  }

  return { isDuplicate, isMismatch, authenticityScore: Math.max(0, Math.min(100, score)), remarks: remarks.join('. ') || 'All checks passed' };
};

// ============ MOCK OCR ENGINE ============
export const mockOcrExtract = (fileName: string): OcrResult => {
  const vendors = ['Hotel Marriott', 'Uber', 'OLA Cabs', 'Swiggy', 'Zomato', 'Indian Railways', 'MakeMyTrip', 'OYO Rooms', 'Taj Hotels', 'McDonald\'s'];
  const amount = Math.floor(Math.random() * 3000) + 200;
  const daysAgo = Math.floor(Math.random() * 30);
  const date = new Date(Date.now() - daysAgo * 86400000).toISOString().split('T')[0];
  return { amount, date, vendor: vendors[Math.floor(Math.random() * vendors.length)] };
};

// ============ CURRENCY CONVERSION ============
const exchangeRates: Record<string, number> = {
  USD: 83.5, EUR: 91.2, GBP: 106.3, JPY: 0.56, AUD: 55.1, CAD: 62.3, SGD: 62.5, AED: 22.7, INR: 1,
};

export const convertCurrency = (amount: number, from: string, to: string): number => {
  const fromRate = exchangeRates[from] || 1;
  const toRate = exchangeRates[to] || 1;
  const inINR = amount * fromRate;
  return Math.round((inINR / toRate) * 100) / 100;
};

export const getSupportedCurrencies = () => Object.keys(exchangeRates);

// Indian cities for dropdowns
export const indianCities = ['Pune', 'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Goa', 'Lucknow', 'Chandigarh', 'Bhopal', 'Patna', 'Kochi', 'Indore', 'Nagpur', 'Surat', 'Vadodara', 'Coimbatore'];

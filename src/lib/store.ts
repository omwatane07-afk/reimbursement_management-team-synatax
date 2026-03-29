// LocalStorage-based persistence layer for the Push-Pull System

export type UserRole = 'admin' | 'manager' | 'approver' | 'employee';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  companyId: string;
  employeeId: string;
  managerId?: string;
  createdAt: string;
}

export interface Company {
  id: string;
  name: string;
  gstin: string;
  country: string;
  currency: string;
  approvalRules: ApprovalRule;
  customRoles: string[];
  createdAt: string;
}

export interface ApprovalRule {
  minApprovalPercent: number;
  levels: string[]; // e.g. ['approver', 'manager', 'admin']
  autoApproveBy?: string; // userId that can auto-approve
}

export interface ExpenseEntry {
  id: string;
  fromLocation: string;
  toLocation: string;
  date: string;
  type: 'food' | 'travel' | 'stay' | 'other';
  amount: number;
  currency: string;
  description: string;
  receiptUrl?: string;
  ocrData?: OcrResult;
}

export interface OcrResult {
  amount: number;
  date: string;
  vendor: string;
}

export interface ApprovalAction {
  approverId: string;
  approverName: string;
  approverRole: UserRole;
  action: 'approved' | 'rejected' | 'escalated';
  comment: string;
  timestamp: string;
}

export interface Expense {
  id: string;
  employeeId: string;
  employeeName: string;
  companyId: string;
  entries: ExpenseEntry[];
  totalAmount: number;
  currency: string;
  status: 'pending' | 'approved' | 'rejected' | 'under_review' | 'escalated';
  currentLevel: number;
  approvals: ApprovalAction[];
  authenticityScore: number;
  validationRemarks: string;
  estimatedTotal?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
  expenseId?: string;
}

// Helpers
const get = <T>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
};
const set = (key: string, val: unknown) => localStorage.setItem(key, JSON.stringify(val));

export const uid = () => crypto.randomUUID();

// Users
export const getUsers = (): User[] => get('pp_users', []);
export const setUsers = (u: User[]) => set('pp_users', u);
export const getUserById = (id: string) => getUsers().find(u => u.id === id);
export const getUserByEmail = (email: string) => getUsers().find(u => u.email === email);
export const addUser = (u: User) => { const all = getUsers(); all.push(u); setUsers(all); };
export const updateUser = (u: User) => { setUsers(getUsers().map(x => x.id === u.id ? u : x)); };
export const deleteUser = (id: string) => setUsers(getUsers().filter(u => u.id !== id));

// Companies
export const getCompanies = (): Company[] => get('pp_companies', []);
export const setCompanies = (c: Company[]) => set('pp_companies', c);
export const getCompanyById = (id: string) => getCompanies().find(c => c.id === id);
export const addCompany = (c: Company) => { const all = getCompanies(); all.push(c); setCompanies(all); };
export const updateCompany = (c: Company) => setCompanies(getCompanies().map(x => x.id === c.id ? c : x));

// Expenses
export const getExpenses = (): Expense[] => get('pp_expenses', []);
export const setExpenses = (e: Expense[]) => set('pp_expenses', e);
export const addExpense = (e: Expense) => { const all = getExpenses(); all.push(e); setExpenses(all); };
export const updateExpense = (e: Expense) => setExpenses(getExpenses().map(x => x.id === e.id ? e : x));

// Notifications
export const getNotifications = (): Notification[] => get('pp_notifications', []);
export const setNotifications = (n: Notification[]) => set('pp_notifications', n);
export const addNotification = (n: Notification) => { const all = getNotifications(); all.push(n); setNotifications(all); };
export const markNotificationRead = (id: string) => setNotifications(getNotifications().map(n => n.id === id ? { ...n, read: true } : n));

// Current user session
export const getCurrentUser = (): User | null => get('pp_currentUser', null);
export const setCurrentUser = (u: User | null) => set('pp_currentUser', u);
export const logout = () => { localStorage.removeItem('pp_currentUser'); };

// Seed initial data
export const seedData = () => {
  if (getCompanies().length > 0) return;
  const companyId = uid();
  const now = new Date().toISOString();

  addCompany({
    id: companyId, name: 'Demo Corp', gstin: '22AAAAA0000A1Z5', country: 'India', currency: 'INR',
    approvalRules: { minApprovalPercent: 60, levels: ['approver', 'manager', 'admin'] }, customRoles: [], createdAt: now,
  });

  // --- Demo Users ---
  const adminId = uid(), managerId = uid(), approver1Id = uid(), approver2Id = uid();
  const emp1Id = uid(), emp2Id = uid(), emp3Id = uid();

  const demoUsers: User[] = [
    { id: adminId, name: 'Rajesh Kumar', email: 'admin@demo.com', password: 'admin123', role: 'admin', companyId, employeeId: 'EMP-001', createdAt: now },
    { id: managerId, name: 'Priya Sharma', email: 'manager@demo.com', password: 'manager123', role: 'manager', companyId, employeeId: 'EMP-002', createdAt: now },
    { id: approver1Id, name: 'Amit Patel', email: 'approver1@demo.com', password: 'approver123', role: 'approver', companyId, employeeId: 'EMP-003', createdAt: now },
    { id: approver2Id, name: 'Sneha Reddy', email: 'approver2@demo.com', password: 'approver123', role: 'approver', companyId, employeeId: 'EMP-004', createdAt: now },
    { id: emp1Id, name: 'Vikram Singh', email: 'employee1@demo.com', password: 'employee123', role: 'employee', companyId, employeeId: 'EMP-005', managerId, createdAt: now },
    { id: emp2Id, name: 'Ananya Gupta', email: 'employee2@demo.com', password: 'employee123', role: 'employee', companyId, employeeId: 'EMP-006', managerId, createdAt: now },
    { id: emp3Id, name: 'Rohan Mehta', email: 'employee3@demo.com', password: 'employee123', role: 'employee', companyId, employeeId: 'EMP-007', managerId, createdAt: now },
  ];
  setUsers(demoUsers);

  // --- Demo Expenses ---
  const exp1Id = uid(), exp2Id = uid(), exp3Id = uid(), exp4Id = uid();

  const demoExpenses: Expense[] = [
    {
      id: exp1Id, employeeId: emp1Id, employeeName: 'Vikram Singh', companyId, currency: 'INR',
      entries: [
        { id: uid(), fromLocation: 'Pune', toLocation: 'Mumbai', date: '2026-03-20', type: 'travel', amount: 1200, currency: 'INR', description: 'Cab to client office' },
        { id: uid(), fromLocation: 'Mumbai', toLocation: 'Mumbai', date: '2026-03-20', type: 'food', amount: 450, currency: 'INR', description: 'Lunch with client' },
        { id: uid(), fromLocation: 'Mumbai', toLocation: 'Mumbai', date: '2026-03-20', type: 'stay', amount: 3500, currency: 'INR', description: 'Hotel stay' },
      ],
      totalAmount: 5150, status: 'pending', currentLevel: 0, approvals: [],
      authenticityScore: 82, validationRemarks: 'All receipts verified', estimatedTotal: 5400,
      createdAt: '2026-03-20T10:00:00Z', updatedAt: '2026-03-20T10:00:00Z',
    },
    {
      id: exp2Id, employeeId: emp2Id, employeeName: 'Ananya Gupta', companyId, currency: 'INR',
      entries: [
        { id: uid(), fromLocation: 'Delhi', toLocation: 'Jaipur', date: '2026-03-18', type: 'travel', amount: 2800, currency: 'INR', description: 'Train ticket' },
        { id: uid(), fromLocation: 'Jaipur', toLocation: 'Jaipur', date: '2026-03-18', type: 'food', amount: 600, currency: 'INR', description: 'Team dinner' },
        { id: uid(), fromLocation: 'Jaipur', toLocation: 'Jaipur', date: '2026-03-19', type: 'stay', amount: 4200, currency: 'INR', description: '2-night stay' },
      ],
      totalAmount: 7600, status: 'under_review', currentLevel: 1,
      approvals: [
        { approverId: approver1Id, approverName: 'Amit Patel', approverRole: 'approver', action: 'approved', comment: 'Looks good, receipts match.', timestamp: '2026-03-22T09:30:00Z' },
        { approverId: approver2Id, approverName: 'Sneha Reddy', approverRole: 'approver', action: 'approved', comment: 'Verified hotel bill.', timestamp: '2026-03-22T11:00:00Z' },
      ],
      authenticityScore: 91, validationRemarks: 'High confidence — OCR matched all fields', estimatedTotal: 7800,
      createdAt: '2026-03-18T08:00:00Z', updatedAt: '2026-03-22T11:00:00Z',
    },
    {
      id: exp3Id, employeeId: emp3Id, employeeName: 'Rohan Mehta', companyId, currency: 'INR',
      entries: [
        { id: uid(), fromLocation: 'Bangalore', toLocation: 'Chennai', date: '2026-03-15', type: 'travel', amount: 3500, currency: 'INR', description: 'Flight ticket' },
        { id: uid(), fromLocation: 'Chennai', toLocation: 'Chennai', date: '2026-03-15', type: 'food', amount: 350, currency: 'INR', description: 'Working lunch' },
      ],
      totalAmount: 3850, status: 'approved', currentLevel: 2,
      approvals: [
        { approverId: approver1Id, approverName: 'Amit Patel', approverRole: 'approver', action: 'approved', comment: 'All clear.', timestamp: '2026-03-17T10:00:00Z' },
        { approverId: managerId, approverName: 'Priya Sharma', approverRole: 'manager', action: 'approved', comment: 'Approved for reimbursement.', timestamp: '2026-03-18T14:00:00Z' },
      ],
      authenticityScore: 95, validationRemarks: 'Perfect match', estimatedTotal: 4000,
      createdAt: '2026-03-15T06:00:00Z', updatedAt: '2026-03-18T14:00:00Z',
    },
    {
      id: exp4Id, employeeId: emp1Id, employeeName: 'Vikram Singh', companyId, currency: 'INR',
      entries: [
        { id: uid(), fromLocation: 'Hyderabad', toLocation: 'Vizag', date: '2026-03-10', type: 'travel', amount: 5500, currency: 'INR', description: 'Cab round trip' },
        { id: uid(), fromLocation: 'Vizag', toLocation: 'Vizag', date: '2026-03-10', type: 'food', amount: 1200, currency: 'INR', description: 'Client dinner' },
        { id: uid(), fromLocation: 'Vizag', toLocation: 'Vizag', date: '2026-03-11', type: 'other', amount: 800, currency: 'INR', description: 'Printing & stationery' },
      ],
      totalAmount: 7500, status: 'rejected', currentLevel: 0,
      approvals: [
        { approverId: approver2Id, approverName: 'Sneha Reddy', approverRole: 'approver', action: 'rejected', comment: 'Cab amount seems inflated for the distance.', timestamp: '2026-03-12T16:00:00Z' },
      ],
      authenticityScore: 38, validationRemarks: 'Claimed cab cost exceeds estimate by 65%. Possible duplicate receipt detected.', estimatedTotal: 4500,
      createdAt: '2026-03-10T07:00:00Z', updatedAt: '2026-03-12T16:00:00Z',
    },
  ];
  setExpenses(demoExpenses);

  // --- Demo Notifications ---
  const demoNotifs: Notification[] = [
    { id: uid(), userId: emp2Id, message: 'Your expense ₹7,600 was approved by Amit Patel', type: 'success', read: false, createdAt: '2026-03-22T09:30:00Z', expenseId: exp2Id },
    { id: uid(), userId: emp2Id, message: 'Your expense ₹7,600 was approved by Sneha Reddy', type: 'success', read: false, createdAt: '2026-03-22T11:00:00Z', expenseId: exp2Id },
    { id: uid(), userId: emp3Id, message: 'Your expense ₹3,850 has been fully approved!', type: 'success', read: true, createdAt: '2026-03-18T14:00:00Z', expenseId: exp3Id },
    { id: uid(), userId: emp1Id, message: 'Your expense ₹7,500 was rejected — cab cost flagged.', type: 'error', read: false, createdAt: '2026-03-12T16:00:00Z', expenseId: exp4Id },
    { id: uid(), userId: managerId, message: 'New expense ₹7,600 from Ananya Gupta is ready for your review.', type: 'info', read: false, createdAt: '2026-03-22T11:05:00Z', expenseId: exp2Id },
    { id: uid(), userId: approver1Id, message: 'New expense ₹5,150 from Vikram Singh needs your review.', type: 'info', read: false, createdAt: '2026-03-20T10:05:00Z', expenseId: exp1Id },
  ];
  setNotifications(demoNotifs);
};

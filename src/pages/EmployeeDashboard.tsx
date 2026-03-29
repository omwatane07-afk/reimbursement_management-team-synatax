import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/DashboardLayout';
import { getExpenses, addExpense, uid } from '@/lib/store';
import type { Expense, ExpenseEntry } from '@/lib/store';
import { estimateCost, mockOcrExtract, validateExpense, indianCities, convertCurrency, getSupportedCurrencies } from '@/lib/engines';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LayoutDashboard, FileText, Plus, Trash2, Upload, Calculator, MapPin, ArrowRight } from 'lucide-react';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const expenses = getExpenses().filter(e => e.employeeId === user?.id);

  const sidebar = (
    <>
      {[
        { id: 'dashboard', icon: LayoutDashboard, label: 'My Dashboard' },
        { id: 'submit', icon: Plus, label: 'New Expense' },
        { id: 'history', icon: FileText, label: 'My Expenses' },
        { id: 'estimator', icon: Calculator, label: 'Cost Estimator' },
      ].map(item => (
        <button key={item.id} onClick={() => setActiveTab(item.id)}
          className={activeTab === item.id ? 'sidebar-link-active' : 'sidebar-link-inactive'}>
          <item.icon size={18} /> {item.label}
        </button>
      ))}
    </>
  );

  return (
    <DashboardLayout sidebar={sidebar} title="Employee Dashboard">
      {activeTab === 'dashboard' && <EmployeeOverview expenses={expenses} onSubmit={() => setActiveTab('submit')} />}
      {activeTab === 'submit' && <ExpenseForm userId={user?.id || ''} userName={user?.name || ''} companyId={user?.companyId || ''} onSubmitted={() => setActiveTab('history')} />}
      {activeTab === 'history' && <ExpenseHistory expenses={expenses} />}
      {activeTab === 'estimator' && <CostEstimator />}
    </DashboardLayout>
  );
};

const EmployeeOverview = ({ expenses, onSubmit }: { expenses: Expense[]; onSubmit: () => void }) => {
  const total = expenses.reduce((s, e) => s + e.totalAmount, 0);
  const pending = expenses.filter(e => e.status === 'pending' || e.status === 'under_review').length;
  const approved = expenses.filter(e => e.status === 'approved').length;
  const rejected = expenses.filter(e => e.status === 'rejected').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Claimed', value: `₹${total.toLocaleString()}`, color: 'gradient-primary' },
          { label: 'Pending', value: pending, color: 'bg-warning' },
          { label: 'Approved', value: approved, color: 'bg-success' },
          { label: 'Rejected', value: rejected, color: 'bg-destructive' },
        ].map(s => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card-interactive">
            <p className="text-sm text-muted-foreground">{s.label}</p>
            <p className="text-2xl font-bold font-display text-card-foreground mt-1">{s.value}</p>
          </motion.div>
        ))}
      </div>
      <div className="card-interactive text-center py-12">
        <div className="w-16 h-16 rounded-2xl gradient-primary mx-auto flex items-center justify-center mb-4">
          <Plus size={28} className="text-primary-foreground" />
        </div>
        <h3 className="text-lg font-display font-semibold text-card-foreground mb-2">Submit New Expense</h3>
        <p className="text-sm text-muted-foreground mb-4">Add your travel, food, and stay expenses</p>
        <Button onClick={onSubmit} className="gradient-primary text-primary-foreground">Create Expense Claim</Button>
      </div>
    </div>
  );
};

const ExpenseForm = ({ userId, userName, companyId, onSubmitted }: { userId: string; userName: string; companyId: string; onSubmitted: () => void }) => {
  const [entries, setEntries] = useState<ExpenseEntry[]>([
    { id: uid(), fromLocation: '', toLocation: '', date: new Date().toISOString().split('T')[0], type: 'travel', amount: 0, currency: 'INR', description: '' }
  ]);
  const [submitting, setSubmitting] = useState(false);

  const addRow = () => setEntries([...entries, { id: uid(), fromLocation: '', toLocation: '', date: new Date().toISOString().split('T')[0], type: 'food', amount: 0, currency: 'INR', description: '' }]);
  const removeRow = (id: string) => entries.length > 1 && setEntries(entries.filter(e => e.id !== id));
  const updateEntry = (id: string, field: string, value: any) => setEntries(entries.map(e => e.id === id ? { ...e, [field]: value } : e));

  const handleOcr = (entryId: string, file: File) => {
    const ocrData = mockOcrExtract(file.name);
    setEntries(entries.map(e => e.id === entryId ? { ...e, amount: ocrData.amount, date: ocrData.date, description: `Receipt from ${ocrData.vendor}`, ocrData, receiptUrl: file.name } : e));
  };

  const handleSubmit = () => {
    if (entries.some(e => !e.fromLocation || !e.toLocation || !e.amount)) return;
    setSubmitting(true);
    const totalAmount = entries.reduce((s, e) => s + e.amount, 0);

    // Estimate
    const firstEntry = entries.find(e => e.type === 'travel');
    let estimatedTotal: number | undefined;
    if (firstEntry) {
      const est = estimateCost({ fromCity: firstEntry.fromLocation, toCity: firstEntry.toLocation, travelMode: 'train', days: entries.length });
      estimatedTotal = est.totalEstimatedCost;
    }

    const expense: Expense = {
      id: uid(), employeeId: userId, employeeName: userName, companyId, entries, totalAmount, currency: 'INR',
      status: 'pending', currentLevel: 0, approvals: [], authenticityScore: 0, validationRemarks: '', estimatedTotal,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };

    // Validate
    const allExpenses = getExpenses();
    const validation = validateExpense(expense, allExpenses);
    expense.authenticityScore = validation.authenticityScore;
    expense.validationRemarks = validation.remarks;

    addExpense(expense);
    setTimeout(() => { setSubmitting(false); onSubmitted(); }, 500);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-display font-semibold text-card-foreground">New Expense Claim</h3>
        <Button onClick={addRow} variant="outline" className="gap-2"><Plus size={16} /> Add Row</Button>
      </div>

      <div className="space-y-3">
        {entries.map((entry, idx) => (
          <motion.div key={entry.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            className="card-interactive">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-medium px-2 py-1 rounded-md bg-primary/10 text-primary">#{idx + 1}</span>
              {entry.ocrData && <span className="text-xs font-medium px-2 py-1 rounded-md bg-success/10 text-success">OCR Verified</span>}
              {entries.length > 1 && (
                <button onClick={() => removeRow(entry.id)} className="ml-auto p-1.5 rounded-md hover:bg-destructive/10 text-destructive"><Trash2 size={16} /></button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* From → To Location */}
              <div className="sm:col-span-2">
                <Label className="text-muted-foreground text-xs flex items-center gap-1"><MapPin size={12} /> Route</Label>
                <div className="flex items-center gap-2 mt-1">
                  <select value={entry.fromLocation} onChange={e => updateEntry(entry.id, 'fromLocation', e.target.value)}
                    className="flex-1 h-10 rounded-lg border border-input bg-background px-3 text-sm">
                    <option value="">From city...</option>
                    {indianCities.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ArrowRight size={18} className="text-muted-foreground flex-shrink-0" />
                  <select value={entry.toLocation} onChange={e => updateEntry(entry.id, 'toLocation', e.target.value)}
                    className="flex-1 h-10 rounded-lg border border-input bg-background px-3 text-sm">
                    <option value="">To city...</option>
                    {indianCities.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Date</Label>
                <Input type="date" value={entry.date} onChange={e => updateEntry(entry.id, 'date', e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Type</Label>
                <select value={entry.type} onChange={e => updateEntry(entry.id, 'type', e.target.value)}
                  className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm">
                  <option value="travel">🚗 Travel</option><option value="food">🍽️ Food</option><option value="stay">🏨 Stay</option><option value="other">📋 Other</option>
                </select>
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Amount (₹)</Label>
                <Input type="number" value={entry.amount || ''} onChange={e => updateEntry(entry.id, 'amount', Number(e.target.value))}
                  disabled={!!entry.ocrData} className="mt-1" placeholder="0" />
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Description</Label>
                <Input value={entry.description} onChange={e => updateEntry(entry.id, 'description', e.target.value)}
                  disabled={!!entry.ocrData} className="mt-1" placeholder="Details..." />
              </div>
              <div className="sm:col-span-2">
                <Label className="text-muted-foreground text-xs">Receipt (OCR auto-fill)</Label>
                <label className="mt-1 flex items-center gap-2 p-2.5 rounded-lg border border-dashed border-input hover:border-primary/50 cursor-pointer transition-colors">
                  <Upload size={16} className="text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{entry.receiptUrl || 'Upload receipt...'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleOcr(entry.id, e.target.files[0])} />
                </label>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex items-center justify-between p-4 rounded-xl bg-muted">
        <div>
          <p className="text-sm text-muted-foreground">Total Amount</p>
          <p className="text-2xl font-bold font-display text-card-foreground">₹{entries.reduce((s, e) => s + e.amount, 0).toLocaleString()}</p>
        </div>
        <Button onClick={handleSubmit} disabled={submitting} className="gradient-primary text-primary-foreground px-8 h-11">
          {submitting ? 'Submitting...' : 'Submit Claim'}
        </Button>
      </div>
    </div>
  );
};

const ExpenseHistory = ({ expenses }: { expenses: Expense[] }) => (
  <div className="space-y-3">
    <h3 className="font-display font-semibold text-card-foreground">My Expenses ({expenses.length})</h3>
    {expenses.length === 0 && <p className="text-center text-sm text-muted-foreground py-12">No expenses submitted yet</p>}
    {expenses.map(e => (
      <motion.div key={e.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card-interactive">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="font-medium text-card-foreground">₹{e.totalAmount.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">{new Date(e.createdAt).toLocaleDateString()} · {e.entries.length} entries</p>
          </div>
          <span className={`status-${e.status === 'approved' ? 'approved' : e.status === 'rejected' ? 'rejected' : 'pending'}`}>{e.status}</span>
        </div>
        {/* Entries */}
        <div className="space-y-1.5">
          {e.entries.map(en => (
            <div key={en.id} className="flex items-center gap-2 text-sm p-2 rounded-md bg-muted">
              <MapPin size={14} className="text-primary" />
              <span className="text-card-foreground">{en.fromLocation}</span>
              <ArrowRight size={12} className="text-muted-foreground" />
              <span className="text-card-foreground">{en.toLocation}</span>
              <span className="ml-auto font-medium text-card-foreground">₹{en.amount.toLocaleString()}</span>
              <span className="text-xs text-muted-foreground capitalize">{en.type}</span>
            </div>
          ))}
        </div>
        {/* Approval trail */}
        {e.approvals.length > 0 && (
          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-xs font-medium text-muted-foreground mb-2">Approval Trail:</p>
            {e.approvals.map((a, i) => (
              <div key={i} className="text-xs text-muted-foreground flex items-center gap-2 mb-1">
                <span className={`w-2 h-2 rounded-full ${a.action === 'approved' ? 'bg-success' : a.action === 'rejected' ? 'bg-destructive' : 'bg-warning'}`} />
                <span className="text-card-foreground font-medium">{a.approverName}</span>
                <span className="capitalize">({a.approverRole})</span>
                <span>— {a.action}</span>
                {a.comment && <span className="italic">"{a.comment}"</span>}
              </div>
            ))}
          </div>
        )}
        {e.validationRemarks && (
          <p className="mt-2 text-xs text-muted-foreground italic">Validation: {e.validationRemarks}</p>
        )}
      </motion.div>
    ))}
  </div>
);

const CostEstimator = () => {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [mode, setMode] = useState<'train' | 'cab' | 'flight'>('train');
  const [days, setDays] = useState(1);
  const [result, setResult] = useState<any>(null);

  const calculate = () => {
    if (!from || !to) return;
    setResult(estimateCost({ fromCity: from, toCity: to, travelMode: mode, days }));
  };

  return (
    <div className="max-w-lg space-y-4">
      <div className="card-interactive space-y-4">
        <h3 className="font-display font-semibold text-card-foreground flex items-center gap-2"><Calculator size={20} /> Trip Cost Estimator</h3>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <Label className="text-muted-foreground text-xs">From</Label>
            <select value={from} onChange={e => setFrom(e.target.value)} className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm">
              <option value="">Select city</option>{indianCities.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <ArrowRight size={18} className="text-muted-foreground mt-5" />
          <div className="flex-1">
            <Label className="text-muted-foreground text-xs">To</Label>
            <select value={to} onChange={e => setTo(e.target.value)} className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm">
              <option value="">Select city</option>{indianCities.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-muted-foreground text-xs">Travel Mode</Label>
            <select value={mode} onChange={e => setMode(e.target.value as any)} className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm">
              <option value="train">🚂 Train</option><option value="cab">🚗 Cab</option><option value="flight">✈️ Flight</option>
            </select>
          </div>
          <div>
            <Label className="text-muted-foreground text-xs">Days</Label>
            <Input type="number" min={1} value={days} onChange={e => setDays(Number(e.target.value))} className="mt-1" />
          </div>
        </div>
        <Button onClick={calculate} className="w-full gradient-primary text-primary-foreground">Calculate Estimate</Button>
      </div>

      {result && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card-interactive">
          <h4 className="font-display font-semibold text-card-foreground mb-3">Estimated Costs</h4>
          <div className="space-y-2">
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Distance</span><span className="text-card-foreground font-medium">{result.distanceKm} km</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Travel ({mode})</span><span className="text-card-foreground font-medium">₹{result.travelCost.toLocaleString()}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Food ({days} days)</span><span className="text-card-foreground font-medium">₹{result.foodCost.toLocaleString()}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Stay ({Math.max(0, days - 1)} nights)</span><span className="text-card-foreground font-medium">₹{result.stayCost.toLocaleString()}</span></div>
            <div className="border-t border-border pt-2 flex justify-between font-semibold">
              <span className="text-card-foreground">Total Estimate</span>
              <span className="text-primary text-lg">₹{result.totalEstimatedCost.toLocaleString()}</span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default EmployeeDashboard;

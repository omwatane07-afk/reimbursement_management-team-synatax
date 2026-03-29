import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/DashboardLayout';
import { getExpenses, updateExpense, addNotification, uid, getUsers } from '@/lib/store';
import type { Expense } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LayoutDashboard, FileText, Check, X, ArrowUpRight, MapPin, ArrowRight, Users, TrendingUp, Shield } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const ManagerDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('review');
  const expenses = getExpenses();
  const underReview = expenses.filter(e => e.status === 'under_review');
  const allExpenses = expenses;

  const sidebar = (
    <>
      {[
        { id: 'review', icon: LayoutDashboard, label: `Review (${underReview.length})` },
        { id: 'team', icon: Users, label: 'Team Overview' },
        { id: 'analytics', icon: TrendingUp, label: 'Analytics' },
        { id: 'all', icon: FileText, label: 'All Expenses' },
      ].map(item => (
        <button key={item.id} onClick={() => setActiveTab(item.id)}
          className={activeTab === item.id ? 'sidebar-link-active' : 'sidebar-link-inactive'}>
          <item.icon size={18} /> {item.label}
        </button>
      ))}
    </>
  );

  return (
    <DashboardLayout sidebar={sidebar} title="Manager Dashboard">
      {activeTab === 'review' && <ManagerReview expenses={underReview} userId={user?.id || ''} userName={user?.name || ''} />}
      {activeTab === 'team' && <TeamOverview expenses={allExpenses} />}
      {activeTab === 'analytics' && <ManagerAnalytics expenses={allExpenses} />}
      {activeTab === 'all' && <AllExpenses expenses={allExpenses} />}
    </DashboardLayout>
  );
};

const ManagerReview = ({ expenses, userId, userName }: { expenses: Expense[]; userId: string; userName: string }) => {
  const [comments, setComments] = useState<Record<string, string>>({});

  const handleAction = (expense: Expense, action: 'approved' | 'rejected' | 'escalated') => {
    const comment = comments[expense.id] || '';
    const approval = { approverId: userId, approverName: userName, approverRole: 'manager' as const, action: action === 'escalated' ? 'escalated' as const : action, comment, timestamp: new Date().toISOString() };
    const newStatus = action === 'approved' ? 'approved' : action === 'rejected' ? 'rejected' : 'escalated';
    updateExpense({ ...expense, approvals: [...expense.approvals, approval], status: newStatus, updatedAt: new Date().toISOString() });
    addNotification({ id: uid(), userId: expense.employeeId, message: `Your expense ₹${expense.totalAmount} was ${action} by Manager ${userName}`, type: action === 'approved' ? 'success' : action === 'rejected' ? 'error' : 'warning', read: false, createdAt: new Date().toISOString(), expenseId: expense.id });
    setComments({ ...comments, [expense.id]: '' });
  };

  return (
    <div className="space-y-4">
      <h3 className="font-display font-semibold text-card-foreground">Manager Review ({expenses.length})</h3>
      {expenses.length === 0 && <p className="text-center text-sm text-muted-foreground py-12">No expenses awaiting manager review</p>}
      {expenses.map(e => (
        <motion.div key={e.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card-interactive">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="font-medium text-card-foreground">{e.employeeName}</p>
              <p className="text-xs text-muted-foreground">{new Date(e.createdAt).toLocaleDateString()}</p>
            </div>
            <p className="text-lg font-bold font-display text-card-foreground">₹{e.totalAmount.toLocaleString()}</p>
          </div>

          {/* Authenticity + Approver data */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="p-2.5 rounded-lg bg-muted">
              <p className="text-xs text-muted-foreground mb-1">Authenticity</p>
              <div className="flex items-center gap-2">
                <Shield size={14} className="text-primary" />
                <span className="font-semibold text-card-foreground">{e.authenticityScore}%</span>
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-muted">
              <p className="text-xs text-muted-foreground mb-1">Approver Votes</p>
              <p className="font-semibold text-card-foreground">
                {e.approvals.filter(a => a.action === 'approved').length} approved / {e.approvals.length} total
              </p>
            </div>
          </div>

          {/* Entries */}
          <div className="space-y-1.5 mb-3">
            {e.entries.map(en => (
              <div key={en.id} className="flex items-center gap-2 text-sm p-2 rounded-md bg-muted">
                <MapPin size={14} className="text-primary" />
                <span className="text-card-foreground">{en.fromLocation}</span>
                <ArrowRight size={12} className="text-muted-foreground" />
                <span className="text-card-foreground">{en.toLocation}</span>
                <span className="ml-auto font-medium text-card-foreground">₹{en.amount.toLocaleString()}</span>
              </div>
            ))}
          </div>

          {/* Approver comments */}
          <div className="mb-3 p-2.5 rounded-lg bg-muted">
            <p className="text-xs font-medium text-muted-foreground mb-1">Approver Comments:</p>
            {e.approvals.map((a, i) => (
              <div key={i} className="text-xs flex items-center gap-1.5 mb-0.5">
                <span className={`w-1.5 h-1.5 rounded-full ${a.action === 'approved' ? 'bg-success' : 'bg-destructive'}`} />
                <span className="font-medium text-card-foreground">{a.approverName}</span>
                <span className="text-muted-foreground">({a.approverRole}) — {a.action} {a.comment && `"${a.comment}"`}</span>
              </div>
            ))}
          </div>

          {/* Action */}
          <div className="flex items-center gap-2">
            <Input value={comments[e.id] || ''} onChange={ev => setComments({ ...comments, [e.id]: ev.target.value })}
              placeholder="Manager comment..." className="flex-1 text-sm" />
            <Button onClick={() => handleAction(e, 'approved')} className="bg-success text-success-foreground gap-1"><Check size={16} /> Approve</Button>
            <Button onClick={() => handleAction(e, 'rejected')} variant="destructive" className="gap-1"><X size={16} /> Reject</Button>
            <Button onClick={() => handleAction(e, 'escalated')} variant="outline" className="gap-1"><ArrowUpRight size={16} /> Escalate</Button>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

const TeamOverview = ({ expenses }: { expenses: Expense[] }) => {
  const users = getUsers().filter(u => u.role === 'employee');
  return (
    <div className="space-y-4">
      <h3 className="font-display font-semibold text-card-foreground">Team Members</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map(u => {
          const userExp = expenses.filter(e => e.employeeId === u.id);
          const total = userExp.reduce((s, e) => s + e.totalAmount, 0);
          return (
            <div key={u.id} className="card-interactive">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-medium">
                  {u.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium text-card-foreground">{u.name}</p>
                  <p className="text-xs text-muted-foreground">{u.employeeId}</p>
                </div>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Claims</span>
                <span className="font-medium text-card-foreground">₹{total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Submissions</span>
                <span className="font-medium text-card-foreground">{userExp.length}</span>
              </div>
            </div>
          );
        })}
        {users.length === 0 && <p className="text-sm text-muted-foreground col-span-full text-center py-8">No employees found</p>}
      </div>
    </div>
  );
};

const ManagerAnalytics = ({ expenses }: { expenses: Expense[] }) => {
  const COLORS = ['hsl(172, 66%, 40%)', 'hsl(38, 92%, 55%)', 'hsl(210, 80%, 55%)', 'hsl(0, 72%, 55%)'];
  const byStatus = ['pending', 'under_review', 'approved', 'rejected'].map(s => ({
    name: s.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
    value: expenses.filter(e => e.status === s).length,
  })).filter(d => d.value > 0);

  const avgScore = expenses.length > 0 ? Math.round(expenses.reduce((s, e) => s + e.authenticityScore, 0) / expenses.length) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-interactive"><p className="text-sm text-muted-foreground">Total Expenses</p><p className="text-2xl font-bold font-display text-card-foreground">{expenses.length}</p></div>
        <div className="card-interactive"><p className="text-sm text-muted-foreground">Total Amount</p><p className="text-2xl font-bold font-display text-card-foreground">₹{expenses.reduce((s, e) => s + e.totalAmount, 0).toLocaleString()}</p></div>
        <div className="card-interactive"><p className="text-sm text-muted-foreground">Avg Authenticity</p><p className="text-2xl font-bold font-display text-primary">{avgScore}%</p></div>
      </div>
      <div className="card-interactive">
        <h3 className="font-display font-semibold text-card-foreground mb-4">Status Overview</h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie data={byStatus} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
              {byStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        {byStatus.length === 0 && <p className="text-center text-sm text-muted-foreground py-8">No data</p>}
      </div>
    </div>
  );
};

const AllExpenses = ({ expenses }: { expenses: Expense[] }) => (
  <div className="space-y-3">
    <h3 className="font-display font-semibold text-card-foreground">All Expenses</h3>
    <div className="card-interactive overflow-x-auto">
      <table className="w-full">
        <thead><tr className="border-b border-border">
          <th className="text-left p-3 text-sm font-medium text-muted-foreground">Employee</th>
          <th className="text-left p-3 text-sm font-medium text-muted-foreground">Amount</th>
          <th className="text-left p-3 text-sm font-medium text-muted-foreground">Status</th>
          <th className="text-left p-3 text-sm font-medium text-muted-foreground">Score</th>
          <th className="text-left p-3 text-sm font-medium text-muted-foreground">Date</th>
        </tr></thead>
        <tbody>
          {expenses.map(e => (
            <tr key={e.id} className="border-b border-border hover:bg-muted/50">
              <td className="p-3 text-sm text-card-foreground">{e.employeeName}</td>
              <td className="p-3 text-sm font-semibold text-card-foreground">₹{e.totalAmount.toLocaleString()}</td>
              <td className="p-3"><span className={`status-${e.status === 'approved' ? 'approved' : e.status === 'rejected' ? 'rejected' : 'pending'}`}>{e.status}</span></td>
              <td className="p-3 text-sm text-muted-foreground">{e.authenticityScore}%</td>
              <td className="p-3 text-sm text-muted-foreground">{new Date(e.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {expenses.length === 0 && <p className="text-center text-sm text-muted-foreground py-8">No expenses</p>}
    </div>
  </div>
);

export default ManagerDashboard;

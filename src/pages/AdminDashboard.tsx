import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/DashboardLayout';
import { getExpenses, getUsers, getCompanies, updateExpense, addNotification, uid, deleteUser, addUser, updateUser } from '@/lib/store';
import type { Expense, User, UserRole } from '@/lib/store';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LayoutDashboard, Users, FileText, Settings, TrendingUp, Building2, Shield, Plus, Trash2, Edit, Eye, Check, X } from 'lucide-react';
import { convertCurrency, getSupportedCurrencies } from '@/lib/engines';

const AdminDashboard = () => {
  const { user, addNotification: notify } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const expenses = getExpenses();
  const users = getUsers();
  const companies = getCompanies();
  const company = companies.find(c => c.id === user?.companyId);

  const sidebarItems = [
    { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
    { id: 'expenses', icon: FileText, label: 'All Expenses' },
    { id: 'users', icon: Users, label: 'User Management' },
    { id: 'analytics', icon: TrendingUp, label: 'Analytics' },
    { id: 'company', icon: Building2, label: 'Company Settings' },
    { id: 'currency', icon: Settings, label: 'Currency Tools' },
  ];

  const sidebar = (
    <>
      {sidebarItems.map(item => (
        <button key={item.id} onClick={() => setActiveTab(item.id)}
          className={activeTab === item.id ? 'sidebar-link-active' : 'sidebar-link-inactive'}>
          <item.icon size={18} /> {item.label}
        </button>
      ))}
    </>
  );

  return (
    <DashboardLayout sidebar={sidebar} title="Admin Dashboard">
      {activeTab === 'overview' && <AdminOverview expenses={expenses} users={users} />}
      {activeTab === 'expenses' && <AdminExpenses expenses={expenses} />}
      {activeTab === 'users' && <UserManagement users={users} companyId={user?.companyId || ''} />}
      {activeTab === 'analytics' && <AnalyticsPanel expenses={expenses} users={users} />}
      {activeTab === 'company' && <CompanySettings company={company} />}
      {activeTab === 'currency' && <CurrencyConverter />}
    </DashboardLayout>
  );
};

const StatCard = ({ label, value, icon: Icon, color }: { label: string; value: string | number; icon: any; color: string }) => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card-interactive">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold font-display text-card-foreground mt-1">{value}</p>
      </div>
      <div className={`p-2.5 rounded-lg ${color}`}><Icon size={20} className="text-primary-foreground" /></div>
    </div>
  </motion.div>
);

const AdminOverview = ({ expenses, users }: { expenses: Expense[]; users: User[] }) => {
  const total = expenses.reduce((s, e) => s + e.totalAmount, 0);
  const pending = expenses.filter(e => e.status === 'pending' || e.status === 'under_review').length;
  const approved = expenses.filter(e => e.status === 'approved').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total Expenses" value={`₹${total.toLocaleString()}`} icon={TrendingUp} color="gradient-primary" />
        <StatCard label="Pending Review" value={pending} icon={FileText} color="bg-warning" />
        <StatCard label="Approved" value={approved} icon={Check} color="bg-success" />
        <StatCard label="Total Users" value={users.length} icon={Users} color="bg-info" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-interactive">
          <h3 className="font-display font-semibold text-card-foreground mb-4">Monthly Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={getLast6Months(expenses)}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 90%)" />
              <XAxis dataKey="month" stroke="hsl(220 10% 45%)" fontSize={12} />
              <YAxis stroke="hsl(220 10% 45%)" fontSize={12} />
              <Tooltip />
              <Line type="monotone" dataKey="amount" stroke="hsl(172 66% 40%)" strokeWidth={2} dot={{ fill: 'hsl(172 66% 40%)' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card-interactive">
          <h3 className="font-display font-semibold text-card-foreground mb-4">Recent Expenses</h3>
          <div className="space-y-3">
            {expenses.slice(0, 5).map(e => (
              <div key={e.id} className="flex items-center justify-between p-3 rounded-lg bg-muted">
                <div>
                  <p className="text-sm font-medium text-card-foreground">{e.employeeName}</p>
                  <p className="text-xs text-muted-foreground">{new Date(e.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-card-foreground">₹{e.totalAmount.toLocaleString()}</p>
                  <span className={`status-${e.status === 'approved' ? 'approved' : e.status === 'rejected' ? 'rejected' : 'pending'}`}>
                    {e.status}
                  </span>
                </div>
              </div>
            ))}
            {expenses.length === 0 && <p className="text-center text-sm text-muted-foreground py-8">No expenses yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminExpenses = ({ expenses }: { expenses: Expense[] }) => {
  const [filter, setFilter] = useState<string>('all');
  const filtered = filter === 'all' ? expenses : expenses.filter(e => e.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {['all', 'pending', 'under_review', 'approved', 'rejected'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f ? 'gradient-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-secondary'}`}>
            {f === 'all' ? 'All' : f.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </button>
        ))}
      </div>
      <div className="card-interactive overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left p-3 text-sm font-medium text-muted-foreground">Employee</th>
              <th className="text-left p-3 text-sm font-medium text-muted-foreground">Amount</th>
              <th className="text-left p-3 text-sm font-medium text-muted-foreground">Status</th>
              <th className="text-left p-3 text-sm font-medium text-muted-foreground">Score</th>
              <th className="text-left p-3 text-sm font-medium text-muted-foreground">Approvals</th>
              <th className="text-left p-3 text-sm font-medium text-muted-foreground">Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(e => (
              <tr key={e.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                <td className="p-3 text-sm text-card-foreground">{e.employeeName}</td>
                <td className="p-3 text-sm font-semibold text-card-foreground">₹{e.totalAmount.toLocaleString()}</td>
                <td className="p-3"><span className={`status-${e.status === 'approved' ? 'approved' : e.status === 'rejected' ? 'rejected' : 'pending'}`}>{e.status}</span></td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-2 rounded-full bg-muted overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${e.authenticityScore}%`, background: e.authenticityScore > 70 ? 'hsl(152 60% 42%)' : e.authenticityScore > 40 ? 'hsl(38 92% 55%)' : 'hsl(0 72% 55%)' }} />
                    </div>
                    <span className="text-xs text-muted-foreground">{e.authenticityScore}%</span>
                  </div>
                </td>
                <td className="p-3 text-sm text-muted-foreground">{e.approvals.filter(a => a.action === 'approved').length}/{e.approvals.length}</td>
                <td className="p-3 text-sm text-muted-foreground">{new Date(e.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-center text-sm text-muted-foreground py-8">No expenses found</p>}
      </div>
    </div>
  );
};

const UserManagement = ({ users, companyId }: { users: User[]; companyId: string }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('employee');
  const [newEmpId, setNewEmpId] = useState('');

  const handleAdd = () => {
    if (!newName || !newEmail || !newEmpId) return;
    addUser({ id: uid(), name: newName, email: newEmail, password: 'password123', role: newRole, companyId, employeeId: newEmpId, createdAt: new Date().toISOString() });
    setShowAdd(false); setNewName(''); setNewEmail(''); setNewEmpId('');
  };

  const handleDelete = (id: string) => { if (confirm('Remove this user?')) deleteUser(id); };
  const handleRoleChange = (u: User, role: UserRole) => { updateUser({ ...u, role }); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-card-foreground">Users ({users.length})</h3>
        <Button onClick={() => setShowAdd(!showAdd)} className="gradient-primary text-primary-foreground gap-2"><Plus size={16} /> Add User</Button>
      </div>

      {showAdd && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="card-interactive">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div><Label className="text-card-foreground">Name</Label><Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Name" className="mt-1" /></div>
            <div><Label className="text-card-foreground">Email</Label><Input value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="Email" className="mt-1" /></div>
            <div><Label className="text-card-foreground">Employee ID</Label><Input value={newEmpId} onChange={e => setNewEmpId(e.target.value)} placeholder="EMP-XXX" className="mt-1" /></div>
            <div>
              <Label className="text-card-foreground">Role</Label>
              <select value={newRole} onChange={e => setNewRole(e.target.value as UserRole)} className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm">
                <option value="employee">Employee</option><option value="approver">Approver</option><option value="manager">Manager</option><option value="admin">Admin</option>
              </select>
            </div>
            <div className="flex items-end"><Button onClick={handleAdd} className="gradient-primary text-primary-foreground w-full">Add</Button></div>
          </div>
        </motion.div>
      )}

      <div className="card-interactive overflow-x-auto">
        <table className="w-full">
          <thead><tr className="border-b border-border">
            <th className="text-left p-3 text-sm font-medium text-muted-foreground">Name</th>
            <th className="text-left p-3 text-sm font-medium text-muted-foreground">Email</th>
            <th className="text-left p-3 text-sm font-medium text-muted-foreground">ID</th>
            <th className="text-left p-3 text-sm font-medium text-muted-foreground">Role</th>
            <th className="text-left p-3 text-sm font-medium text-muted-foreground">Actions</th>
          </tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-b border-border hover:bg-muted/50">
                <td className="p-3 text-sm text-card-foreground font-medium">{u.name}</td>
                <td className="p-3 text-sm text-muted-foreground">{u.email}</td>
                <td className="p-3 text-sm text-muted-foreground">{u.employeeId}</td>
                <td className="p-3">
                  <select value={u.role} onChange={e => handleRoleChange(u, e.target.value as UserRole)}
                    className="text-xs px-2 py-1 rounded-md border border-input bg-background">
                    <option value="employee">Employee</option><option value="approver">Approver</option><option value="manager">Manager</option><option value="admin">Admin</option>
                  </select>
                </td>
                <td className="p-3">
                  <button onClick={() => handleDelete(u.id)} className="p-1.5 rounded-md hover:bg-destructive/10 text-destructive"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AnalyticsPanel = ({ expenses, users }: { expenses: Expense[]; users: User[] }) => {
  const byType = ['food', 'travel', 'stay', 'other'].map(t => ({
    name: t.charAt(0).toUpperCase() + t.slice(1),
    value: expenses.reduce((s, e) => s + e.entries.filter(en => en.type === t).reduce((ss, en) => ss + en.amount, 0), 0),
  })).filter(d => d.value > 0);

  const byStatus = ['pending', 'approved', 'rejected', 'under_review'].map(s => ({
    name: s.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
    value: expenses.filter(e => e.status === s).length,
  })).filter(d => d.value > 0);

  const COLORS = ['hsl(172, 66%, 40%)', 'hsl(38, 92%, 55%)', 'hsl(210, 80%, 55%)', 'hsl(0, 72%, 55%)'];

  const byEmployee = users.filter(u => u.role === 'employee').map(u => ({
    name: u.name.split(' ')[0],
    total: expenses.filter(e => e.employeeId === u.id).reduce((s, e) => s + e.totalAmount, 0),
  })).filter(d => d.total > 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-interactive">
          <h3 className="font-display font-semibold text-card-foreground mb-4">Expense by Category</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={byType} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {byType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card-interactive">
          <h3 className="font-display font-semibold text-card-foreground mb-4">Status Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={byStatus}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 90%)" />
              <XAxis dataKey="name" stroke="hsl(220 10% 45%)" fontSize={12} />
              <YAxis stroke="hsl(220 10% 45%)" fontSize={12} />
              <Tooltip /><Bar dataKey="value" fill="hsl(172 66% 40%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card-interactive lg:col-span-2">
          <h3 className="font-display font-semibold text-card-foreground mb-4">Expense by Employee</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={byEmployee}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 90%)" />
              <XAxis dataKey="name" stroke="hsl(220 10% 45%)" fontSize={12} />
              <YAxis stroke="hsl(220 10% 45%)" fontSize={12} />
              <Tooltip /><Bar dataKey="total" fill="hsl(38 92% 55%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          {byEmployee.length === 0 && <p className="text-center text-sm text-muted-foreground py-8">No expense data</p>}
        </div>
      </div>
    </div>
  );
};

const CompanySettings = ({ company }: { company: any }) => {
  if (!company) return <p className="text-muted-foreground">No company found</p>;
  return (
    <div className="space-y-4">
      <div className="card-interactive">
        <h3 className="font-display font-semibold text-card-foreground mb-4 flex items-center gap-2"><Building2 size={20} /> Company Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label className="text-muted-foreground text-xs">Company Name</Label><p className="text-card-foreground font-medium">{company.name}</p></div>
          <div><Label className="text-muted-foreground text-xs">GSTIN</Label><p className="text-card-foreground font-medium font-mono">{company.gstin}</p></div>
          <div><Label className="text-muted-foreground text-xs">Country</Label><p className="text-card-foreground font-medium">{company.country}</p></div>
          <div><Label className="text-muted-foreground text-xs">Currency</Label><p className="text-card-foreground font-medium">{company.currency}</p></div>
        </div>
      </div>
      <div className="card-interactive">
        <h3 className="font-display font-semibold text-card-foreground mb-4 flex items-center gap-2"><Shield size={20} /> Approval Rules</h3>
        <div className="space-y-2">
          <p className="text-sm text-card-foreground">Min. Approval: <span className="font-semibold text-primary">{company.approvalRules.minApprovalPercent}%</span></p>
          <p className="text-sm text-card-foreground">Levels: {company.approvalRules.levels.map((l: string) => (
            <span key={l} className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-xs font-medium mr-1 capitalize">{l}</span>
          ))}</p>
        </div>
      </div>
    </div>
  );
};

const CurrencyConverter = () => {
  const [amount, setAmount] = useState(1000);
  const [from, setFrom] = useState('INR');
  const [to, setTo] = useState('USD');
  const currencies = getSupportedCurrencies();
  const converted = convertCurrency(amount, from, to);

  return (
    <div className="max-w-lg">
      <div className="card-interactive space-y-4">
        <h3 className="font-display font-semibold text-card-foreground">Currency Converter</h3>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label className="text-muted-foreground text-xs">Amount</Label>
            <Input type="number" value={amount} onChange={e => setAmount(Number(e.target.value))} className="mt-1" />
          </div>
          <div>
            <Label className="text-muted-foreground text-xs">From</Label>
            <select value={from} onChange={e => setFrom(e.target.value)} className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm">
              {currencies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <Label className="text-muted-foreground text-xs">To</Label>
            <select value={to} onChange={e => setTo(e.target.value)} className="mt-1 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm">
              {currencies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="p-4 rounded-lg bg-primary/10 text-center">
          <p className="text-sm text-muted-foreground">{amount} {from} =</p>
          <p className="text-3xl font-bold font-display text-primary">{converted.toLocaleString()} {to}</p>
        </div>
      </div>
    </div>
  );
};

// Helpers
const getLast6Months = (expenses: Expense[]) => {
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('default', { month: 'short' });
    const amount = expenses.filter(e => e.createdAt.startsWith(key)).reduce((s, e) => s + e.totalAmount, 0);
    months.push({ month: label, amount });
  }
  return months;
};

export default AdminDashboard;

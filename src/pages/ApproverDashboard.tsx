import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/DashboardLayout';
import { getExpenses, updateExpense, addNotification, uid } from '@/lib/store';
import type { Expense } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LayoutDashboard, FileText, Check, X, MessageSquare, MapPin, ArrowRight, Shield } from 'lucide-react';

const ApproverDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('pending');
  const expenses = getExpenses();
  const pending = expenses.filter(e => e.status === 'pending' || e.status === 'under_review');
  const reviewed = expenses.filter(e => e.approvals.some(a => a.approverId === user?.id));

  const sidebar = (
    <>
      {[
        { id: 'pending', icon: LayoutDashboard, label: `Pending (${pending.length})` },
        { id: 'reviewed', icon: FileText, label: 'My Reviews' },
      ].map(item => (
        <button key={item.id} onClick={() => setActiveTab(item.id)}
          className={activeTab === item.id ? 'sidebar-link-active' : 'sidebar-link-inactive'}>
          <item.icon size={18} /> {item.label}
        </button>
      ))}
    </>
  );

  return (
    <DashboardLayout sidebar={sidebar} title="Approver Panel">
      {activeTab === 'pending' && <PendingReview expenses={pending} userId={user?.id || ''} userName={user?.name || ''} />}
      {activeTab === 'reviewed' && <ReviewedList expenses={reviewed} userId={user?.id || ''} />}
    </DashboardLayout>
  );
};

const PendingReview = ({ expenses, userId, userName }: { expenses: Expense[]; userId: string; userName: string }) => {
  const [comments, setComments] = useState<Record<string, string>>({});

  const handleAction = (expense: Expense, action: 'approved' | 'rejected') => {
    const comment = comments[expense.id] || '';
    const approval = { approverId: userId, approverName: userName, approverRole: 'approver' as const, action, comment, timestamp: new Date().toISOString() };
    const updatedApprovals = [...expense.approvals, approval];
    const approvedCount = updatedApprovals.filter(a => a.action === 'approved').length;
    const totalApprovers = updatedApprovals.length;
    const approvalPercent = totalApprovers > 0 ? (approvedCount / totalApprovers) * 100 : 0;

    let newStatus = expense.status;
    if (action === 'rejected') newStatus = 'rejected';
    else if (approvalPercent >= 60) newStatus = 'under_review'; // forward to manager
    else newStatus = 'pending';

    updateExpense({ ...expense, approvals: updatedApprovals, status: newStatus, updatedAt: new Date().toISOString() });
    addNotification({ id: uid(), userId: expense.employeeId, message: `Your expense ₹${expense.totalAmount} was ${action} by ${userName}`, type: action === 'approved' ? 'success' : 'error', read: false, createdAt: new Date().toISOString(), expenseId: expense.id });
    setComments({ ...comments, [expense.id]: '' });
  };

  return (
    <div className="space-y-4">
      <h3 className="font-display font-semibold text-card-foreground">Pending Requests ({expenses.length})</h3>
      {expenses.length === 0 && <p className="text-center text-sm text-muted-foreground py-12">No pending expenses</p>}
      {expenses.map(e => (
        <motion.div key={e.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card-interactive">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="font-medium text-card-foreground">{e.employeeName}</p>
              <p className="text-xs text-muted-foreground">{new Date(e.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold font-display text-card-foreground">₹{e.totalAmount.toLocaleString()}</p>
              {e.estimatedTotal && <p className="text-xs text-muted-foreground">Est: ₹{e.estimatedTotal.toLocaleString()}</p>}
            </div>
          </div>

          {/* Authenticity Score */}
          <div className="flex items-center gap-3 mb-3 p-2.5 rounded-lg bg-muted">
            <Shield size={16} className="text-primary" />
            <div className="flex-1">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Authenticity Score</span>
                <span className="font-medium text-card-foreground">{e.authenticityScore}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-secondary overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${e.authenticityScore}%`, background: e.authenticityScore > 70 ? 'hsl(152 60% 42%)' : e.authenticityScore > 40 ? 'hsl(38 92% 55%)' : 'hsl(0 72% 55%)' }} />
              </div>
            </div>
          </div>
          {e.validationRemarks && <p className="text-xs text-muted-foreground italic mb-3">⚠ {e.validationRemarks}</p>}

          {/* Entries */}
          <div className="space-y-1.5 mb-3">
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

          {/* Previous approvals */}
          {e.approvals.length > 0 && (
            <div className="mb-3 p-2.5 rounded-lg bg-muted">
              <p className="text-xs font-medium text-muted-foreground mb-1">Previous Reviews:</p>
              {e.approvals.map((a, i) => (
                <div key={i} className="text-xs flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${a.action === 'approved' ? 'bg-success' : 'bg-destructive'}`} />
                  <span className="font-medium text-card-foreground">{a.approverName}</span>
                  <span className="text-muted-foreground">— {a.action} {a.comment && `"${a.comment}"`}</span>
                </div>
              ))}
            </div>
          )}

          {/* Action */}
          <div className="flex items-center gap-2">
            <Input value={comments[e.id] || ''} onChange={ev => setComments({ ...comments, [e.id]: ev.target.value })}
              placeholder="Add comment..." className="flex-1 text-sm" />
            <Button onClick={() => handleAction(e, 'approved')} className="bg-success text-success-foreground gap-1 px-4"><Check size={16} /> Approve</Button>
            <Button onClick={() => handleAction(e, 'rejected')} variant="destructive" className="gap-1 px-4"><X size={16} /> Reject</Button>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

const ReviewedList = ({ expenses, userId }: { expenses: Expense[]; userId: string }) => (
  <div className="space-y-3">
    <h3 className="font-display font-semibold text-card-foreground">My Reviews</h3>
    {expenses.map(e => {
      const myReview = e.approvals.find(a => a.approverId === userId);
      return (
        <div key={e.id} className="card-interactive">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-card-foreground">{e.employeeName} — ₹{e.totalAmount.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">{myReview?.comment || 'No comment'}</p>
            </div>
            <span className={`status-${myReview?.action === 'approved' ? 'approved' : 'rejected'}`}>{myReview?.action}</span>
          </div>
        </div>
      );
    })}
    {expenses.length === 0 && <p className="text-center text-sm text-muted-foreground py-12">No reviews yet</p>}
  </div>
);

export default ApproverDashboard;

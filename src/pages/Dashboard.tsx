import { useEffect, useState } from "react";
import api from "../lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { LogOut, PlusCircle, TrendingUp, AlertCircle, RefreshCcw } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../components/ui/dialog";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

type Transaction = {
  _id: string;
  amount: number;
  type: string;
  category: string;
  date: string;
  notes: string;
};

export default function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [insights, setInsights] = useState<string[]>([]);
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Food");
  const [notes, setNotes] = useState("");
  const [budgetLimit, setBudgetLimit] = useState("");
  const [budgetCategory, setBudgetCategory] = useState("Food");
  const [budgets, setBudgets] = useState<any[]>([]);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [resetting, setResetting] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const txRes = await api.get("/transactions");
      setTransactions(txRes.data.data);
      const inRes = await api.get("/insights");
      setInsights(inRes.data.data);
      const bgRes = await api.get("/budgets");
      setBudgets(bgRes.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/transactions", {
        amount: Number(amount),
        type,
        category,
        date: new Date().toISOString(),
        notes
      });
      setAmount("");
      setNotes("");
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/budgets", {
        category: budgetCategory,
        limit: Number(budgetLimit),
        month: new Date().toISOString().slice(0, 7) // Format: YYYY-MM
      });
      setBudgetLimit("");
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMonthlyReset = async () => {
    setResetting(true);
    try {
      await api.delete("/transactions/all");
      await api.delete("/budgets/all");
      setShowResetDialog(false);
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    } finally {
      setResetting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const totalExpense = transactions.filter(t => t.type === "expense").reduce((acc, t) => acc + t.amount, 0);
  const totalIncome = transactions.filter(t => t.type === "income").reduce((acc, t) => acc + t.amount, 0);

  // Group by category for pie chart
  const categoryDataMap = transactions.filter(t => t.type === "expense").reduce((acc: any, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});
  const chartData = Object.keys(categoryDataMap).map(key => ({ name: key, value: categoryDataMap[key] }));
  const COLORS = ['#22C55E', '#F59E0B', '#EF4444', '#3B82F6', '#8B5CF6'];

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowResetDialog(true)} className="flex gap-2 border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600">
            <RefreshCcw className="w-4 h-4" /> Monthly Reset
          </Button>
          <Button variant="outline" onClick={handleLogout} className="flex gap-2">
            <LogOut className="w-4 h-4" /> Logout
          </Button>
        </div>
      </div>

      {/* Monthly Reset Confirmation Dialog */}
      <Dialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-red-500">Monthly Reset</DialogTitle>
            <DialogDescription>
              This will permanently delete <strong>all transactions and budgets</strong> for your account.
              This action cannot be undone. Are you sure you want to start fresh?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowResetDialog(false)}>Cancel</Button>
            <Button
              className="bg-red-500 hover:bg-red-600 text-white"
              onClick={handleMonthlyReset}
              disabled={resetting}
            >
              {resetting ? "Resetting..." : "Yes, Reset Everything"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-500">Total Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">₹{totalIncome - totalExpense}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-500">Total Income</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">+₹{totalIncome}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-500">Total Expense</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">-₹{totalExpense}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-500">Active Budgets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">{budgets.length} Areas</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Expense By Category</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={chartData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {chartData.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-slate-500">No expenses yet</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {transactions.slice(0, 5).map((t) => (
                  <div key={t._id} className="flex justify-between items-center p-4 bg-slate-50 rounded-xl">
                    <div>
                      <p className="font-semibold">{t.category}</p>
                      <p className="text-sm text-slate-500">{new Date(t.date).toLocaleDateString()} {t.notes && `- ${t.notes}`}</p>
                    </div>
                    <div className={`font-bold ${t.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                      {t.type === 'income' ? '+' : '-'}₹{t.amount}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Add Transaction</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddTransaction} className="space-y-4">
                <div className="flex items-center gap-2">
                  <Select value={type} onValueChange={(v) => v && setType(v)}>
                    <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="expense">Expense</SelectItem>
                      <SelectItem value="income">Income</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={category} onValueChange={(v) => v && setCategory(v)}>
                    <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Food">Food</SelectItem>
                      <SelectItem value="Transport">Transport</SelectItem>
                      <SelectItem value="Salary">Salary</SelectItem>
                      <SelectItem value="Entertainment">Entertainment</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Input type="number" placeholder="Amount (₹)" value={amount} onChange={(e) => setAmount(e.target.value)} required />
                <Input type="text" placeholder="Notes (Optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
                <Button type="submit" className="w-full bg-green-500 hover:bg-green-600 text-white">
                  <PlusCircle className="mr-2 h-4 w-4" /> Add
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="bg-slate-50 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><TrendingUp className="text-blue-500"/> AI Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {insights.map((insight, idx) => (
                  <li key={idx} className="flex gap-2 text-sm items-start">
                    <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                    <span>{insight}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Set Budget Limit</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddBudget} className="space-y-4">
                <Select value={budgetCategory} onValueChange={(v) => v && setBudgetCategory(v)}>
                  <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Food">Food</SelectItem>
                    <SelectItem value="Transport">Transport</SelectItem>
                    <SelectItem value="Salary">Salary</SelectItem>
                    <SelectItem value="Entertainment">Entertainment</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <Input type="number" placeholder="Budget Limit (₹)" value={budgetLimit} onChange={(e) => setBudgetLimit(e.target.value)} required />
                <Button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white">
                  <PlusCircle className="mr-2 h-4 w-4" /> Set Limit
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

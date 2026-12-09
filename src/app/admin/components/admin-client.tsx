'use client';

import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { useSaaS } from '@/components/saas/saas-provider';
import { 
    TrendingUp, 
    DollarSign, 
    TriangleAlert, 
    Activity,
    Loader2,
    BarChart3,
    ArrowDownLeft,
    Users,
    Medal,
    Calendar,
    ChevronRight,
    ArrowUpRight,
    User as UserIcon
} from 'lucide-react';
import { SummaryCard } from '@/components/dashboard/summary-card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
    format, 
    parseISO, 
    startOfMonth, 
    endOfMonth,
    startOfWeek,
    endOfWeek,
    startOfDay,
    endOfDay,
    startOfYear,
    endOfYear,
    isWithinInterval,
    eachDayOfInterval,
    isSameDay
} from 'date-fns';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    Cell,
    PieChart,
    Pie,
    Legend
} from 'recharts';
import { ScrollArea } from '@/components/ui/scroll-area';

type TimePeriod = 'today' | 'week' | 'month' | 'year';

export function AdminClient() {
  const { tenant } = useSaaS();
  const firestore = useFirestore();
  const [period, setPeriod] = useState<TimePeriod>('month');

  // Data Fetching
  const salesQuery = useMemoFirebase(() => {
    if (!tenant) return null;
    return query(collection(firestore, 'sales_transactions'), where('tenantId', '==', tenant.id));
  }, [firestore, tenant?.id]);

  const expensesQuery = useMemoFirebase(() => {
    if (!tenant) return null;
    return query(collection(firestore, 'expenses'), where('tenantId', '==', tenant.id));
  }, [firestore, tenant?.id]);

  const usersQuery = useMemoFirebase(() => {
    if (!tenant) return null;
    return query(collection(firestore, 'users'), where('tenantIds', 'array-contains', tenant.id));
  }, [firestore, tenant?.id]);

  const { data: sales, isLoading: salesLoading } = useCollection(salesQuery);
  const { data: expenses, isLoading: expLoading } = useCollection(expensesQuery);
  const { data: users, isLoading: usersLoading } = useCollection(usersQuery);

  const stats = useMemo(() => {
    if (!sales || !expenses || !users) return null;

    const now = new Date();
    let interval: { start: Date; end: Date };

    switch (period) {
        case 'today': interval = { start: startOfDay(now), end: endOfDay(now) }; break;
        case 'week': interval = { start: startOfWeek(now), end: endOfWeek(now) }; break;
        case 'month': interval = { start: startOfMonth(now), end: endOfMonth(now) }; break;
        case 'year': interval = { start: startOfYear(now), end: endOfYear(now) }; break;
        default: interval = { start: startOfMonth(now), end: endOfMonth(now) };
    }

    const filteredSales = sales.filter(s => {
        try { return isWithinInterval(parseISO(s.date), interval); } catch { return false; }
    });

    const filteredExpenses = expenses.filter(e => {
        try { return isWithinInterval(parseISO(e.date), interval); } catch { return false; }
    });

    // Dashboard Metrics
    const totalRevenue = filteredSales.reduce((acc, s) => acc + (Number(s.total) || 0), 0);
    const totalDebt = filteredSales.reduce((acc, s) => acc + (Number(s.balance) || 0), 0);
    
    // COGS
    const totalCogs = filteredSales.reduce((acc, s) => {
        const saleCogs = s.items?.reduce((c: number, i: any) => c + (Number(i.buyingPrice || 0) * (Number(i.quantity) || 1)), 0) || 0;
        return acc + saleCogs;
    }, 0);

    const totalExp = filteredExpenses.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
    const netProfit = totalRevenue - (totalCogs + totalExp);
    const margin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    // Staff Sales Rankings
    const staffStatsMap: Record<string, any> = {};
    users.forEach(u => {
        staffStatsMap[u.id] = { 
            id: u.id, 
            name: u.name || 'Unknown Staff', 
            email: u.email,
            salesCount: 0, 
            salesValue: 0 
        };
    });

    filteredSales.forEach(s => {
        const uid = s.createdBy?.uid || 'system';
        if (staffStatsMap[uid]) {
            staffStatsMap[uid].salesCount += 1;
            staffStatsMap[uid].salesValue += Number(s.total) || 0;
        } else if (uid !== 'system') {
            // Handle case where sale creator is not in current user list (e.g. deleted user)
            staffStatsMap[uid] = { 
                id: uid, 
                name: s.createdBy?.name || 'Previous Staff', 
                email: 'N/A',
                salesCount: 1, 
                salesValue: Number(s.total) || 0 
            };
        }
    });

    const staffRankings = Object.values(staffStatsMap)
        .filter((s: any) => s.salesCount > 0 || users.some(u => u.id === s.id))
        .sort((a: any, b: any) => b.salesValue - a.salesValue);

    // Chart: Daily Trend
    const chartDays = eachDayOfInterval(interval);
    const dailyTrend = chartDays.map(day => {
        const daySales = filteredSales.filter(s => isSameDay(parseISO(s.date), day));
        const dayTotal = daySales.reduce((acc, s) => acc + (Number(s.total) || 0), 0);
        return {
            date: format(day, period === 'year' ? 'MMM' : 'dd MMM'),
            amount: dayTotal
        };
    });

    const performanceData = [
        { name: 'Revenue', value: totalRevenue, color: 'hsl(var(--primary))' },
        { name: 'Stock Costs', value: totalCogs, color: '#f59e0b' },
        { name: 'Expenses', value: totalExp, color: 'hsl(var(--destructive))' }
    ];

    return {
        revenue: totalRevenue,
        debt: totalDebt,
        margin,
        netProfit,
        dailyTrend,
        performanceData,
        staffRankings,
        totalCogs,
        totalExp,
        salesCount: filteredSales.length
    };
  }, [sales, expenses, users, period]);

  const formatKes = (val: number) => {
      return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(val);
  };

  if (salesLoading || expLoading || usersLoading) {
      return (
        <div className="flex h-[60vh] flex-col items-center justify-center space-y-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground animate-pulse">Establishing Intel Hub...</p>
        </div>
      );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto">
      <PageHeader 
        title="Admin Analysis Hub" 
        description="Visual intelligence and data-driven insights for your business node."
        actions={
            <div className="flex items-center gap-3">
                <Badge variant="outline" className="hidden sm:flex h-9 px-4 font-black uppercase text-[10px] tracking-widest border-2">
                    <Calendar className="h-3 w-3 mr-2 text-primary" /> Period Filter
                </Badge>
                <Select value={period} onValueChange={(v: any) => setPeriod(v)}>
                    <SelectTrigger className="h-9 w-40 bg-white font-black uppercase text-[10px] tracking-widest border-2 rounded-xl">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="today">Today</SelectItem>
                        <SelectItem value="week">This Week</SelectItem>
                        <SelectItem value="month">This Month</SelectItem>
                        <SelectItem value="year">Full Year</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <SummaryCard 
            title="Revenue" 
            value={formatKes(stats.revenue)} 
            icon={DollarSign} 
            description={`Total for ${period.toUpperCase()}`}
          />
          <SummaryCard 
            title="Net Profit" 
            value={formatKes(stats.netProfit)} 
            icon={TrendingUp} 
            description={`${stats.margin.toFixed(1)}% Margin`} 
            className="border-l-4 border-l-green-500"
          />
          <SummaryCard 
            title="Total Costs" 
            value={formatKes(stats.totalCogs + stats.totalExp)} 
            icon={ArrowDownLeft} 
            description="Stock + OpEx" 
            className="border-l-4 border-l-red-500"
          />
          <SummaryCard 
            title="Debt Incurred" 
            value={formatKes(stats.debt)} 
            icon={TriangleAlert} 
            description="Unpaid from period" 
          />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* DAILY REVENUE TREND */}
          <Card className="shadow-xl border-none ring-1 ring-black/5 overflow-hidden rounded-3xl bg-white">
              <CardHeader className="bg-muted/10 border-b p-6">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded-lg">
                        <BarChart3 className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                        <CardTitle className="text-sm font-black uppercase tracking-widest">Sales Velocity Trend</CardTitle>
                        <CardDescription>Performance progression for {period}</CardDescription>
                    </div>
                  </div>
              </CardHeader>
              <CardContent className="p-6 h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={stats.dailyTrend}>
                          <defs>
                              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                              </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                          <XAxis dataKey="date" fontSize={9} fontFamily="monospace" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                          <YAxis fontSize={9} fontFamily="monospace" axisLine={false} tickLine={false} tickFormatter={(v) => `${v/1000}k`} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                          <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase' }} />
                          <Area type="monotone" dataKey="amount" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
                      </AreaChart>
                  </ResponsiveContainer>
              </CardContent>
          </Card>

          {/* STAFF SALES LEADERBOARD */}
          <Card className="shadow-xl border-none ring-1 ring-black/5 overflow-hidden rounded-3xl bg-white flex flex-col">
              <CardHeader className="bg-primary/5 border-b p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary p-2 rounded-lg shadow-sm">
                            <Users className="h-4 w-4 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-sm font-black uppercase tracking-widest">Staff Performance Audit</CardTitle>
                            <CardDescription>Sales contribution ranked for {period}</CardDescription>
                        </div>
                    </div>
                    <Badge variant="outline" className="bg-white border-2 text-[8px] font-black uppercase h-6 px-3">{period}</Badge>
                  </div>
              </CardHeader>
              <CardContent className="p-0 flex-grow">
                  <ScrollArea className="h-[350px]">
                      <div className="divide-y">
                          {stats.staffRankings.map((staff: any, idx: number) => (
                              <div key={staff.id} className="p-5 flex items-center justify-between hover:bg-muted/5 transition-colors group">
                                  <div className="flex items-center gap-4">
                                      <div className="relative">
                                        <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center border group-hover:bg-primary/10 group-hover:border-primary/20 transition-colors">
                                            <UserIcon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                                        </div>
                                        {idx === 0 && (
                                            <div className="absolute -top-2 -right-2 bg-yellow-400 text-white rounded-full p-1 shadow-lg border-2 border-white">
                                                <Medal className="h-3 w-3" />
                                            </div>
                                        )}
                                      </div>
                                      <div>
                                          <p className="text-xs font-black uppercase tracking-tight text-foreground">{staff.name}</p>
                                          <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-40">{staff.salesCount} Sales Executed</p>
                                      </div>
                                  </div>
                                  <div className="text-right">
                                      <p className="text-sm font-black text-primary">{formatKes(staff.salesValue)}</p>
                                      <div className="flex items-center justify-end gap-1 text-[8px] font-black uppercase text-green-600">
                                          <TrendingUp className="h-2 w-2" /> Contribution
                                      </div>
                                  </div>
                              </div>
                          ))}
                          {stats.staffRankings.length === 0 && (
                              <div className="p-20 text-center space-y-3">
                                  <Users className="h-10 w-10 mx-auto text-muted-foreground opacity-20" />
                                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">No sales data recorded for this period</p>
                              </div>
                          )}
                      </div>
                  </ScrollArea>
              </CardContent>
              <CardFooter className="bg-muted/5 border-t p-4 flex justify-between items-center">
                  <span className="text-[9px] font-bold text-muted-foreground uppercase">Top Performance ranking</span>
                  <Badge className="bg-primary/5 text-primary border-none font-black text-[9px] h-5">LIVE AUDIT</Badge>
              </CardFooter>
          </Card>

          {/* FINANCIAL ANALYSIS */}
          <Card className="shadow-xl border-none ring-1 ring-black/5 overflow-hidden rounded-3xl bg-white">
              <CardHeader className="bg-muted/10 border-b p-6">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded-lg">
                        <TrendingUp className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                        <CardTitle className="text-sm font-black uppercase tracking-widest">Cost vs Revenue</CardTitle>
                        <CardDescription>Acquisition Costs vs Operating Revenue</CardDescription>
                    </div>
                  </div>
              </CardHeader>
              <CardContent className="p-6 h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.performanceData} barGap={20}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                          <XAxis dataKey="name" fontSize={10} fontStyle="bold" axisLine={false} tickLine={false} />
                          <YAxis fontSize={9} axisLine={false} tickLine={false} tickFormatter={(v) => `${v/1000}k`} />
                          <Tooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                          <Bar dataKey="value" radius={[12, 12, 0, 0]} barSize={80}>
                              {stats.performanceData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                          </Bar>
                      </BarChart>
                  </ResponsiveContainer>
              </CardContent>
          </Card>

          {/* SPEND ANALYSIS */}
          <Card className="shadow-xl border-none ring-1 ring-black/5 overflow-hidden rounded-3xl bg-white">
                <CardHeader className="bg-muted/10 border-b p-6">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary/10 p-2 rounded-lg">
                            <Activity className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                            <CardTitle className="text-sm font-black uppercase tracking-widest">Financial Summary</CardTitle>
                            <CardDescription>Cumulative flow metrics for {period}</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-5 bg-muted/20 rounded-2xl border border-black/5 shadow-sm">
                            <span className="text-[10px] font-black uppercase text-muted-foreground">Total Revenue</span>
                            <span className="text-sm font-black">{formatKes(stats.revenue)}</span>
                        </div>
                        <div className="flex items-center justify-between p-5 bg-muted/20 rounded-2xl border border-black/5 shadow-sm">
                            <span className="text-[10px] font-black uppercase text-muted-foreground">Stock Acquisition</span>
                            <span className="text-sm font-black text-amber-600">-{formatKes(stats.totalCogs)}</span>
                        </div>
                        <div className="flex items-center justify-between p-5 bg-muted/20 rounded-2xl border border-black/5 shadow-sm">
                            <span className="text-[10px] font-black uppercase text-muted-foreground">Operating Expenses</span>
                            <span className="text-sm font-black text-red-600">-{formatKes(stats.totalExp)}</span>
                        </div>
                        <div className="flex items-center justify-between p-6 bg-primary text-white rounded-2xl shadow-xl">
                            <span className="text-[11px] font-black uppercase tracking-widest">Net Net Profit</span>
                            <span className="text-xl font-black">{formatKes(stats.netProfit)}</span>
                        </div>
                    </div>
                </CardContent>
          </Card>
      </div>

      <div className="text-center pt-12 opacity-20">
          <p className="text-[11px] font-black tracking-[0.3em] uppercase">v3.28 &bull; Secure Intelligence Node</p>
      </div>
    </div>
  );
}

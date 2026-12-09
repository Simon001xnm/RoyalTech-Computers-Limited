'use client';

/**
 * @fileOverview Business Intelligence Hub
 * Unified analytics for sales, costs (COGS), and staff productivity.
 */

import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { 
  Download, 
  Loader2, 
  Activity, 
  ShoppingCart, 
  ReceiptText, 
  User as UserIcon, 
  DollarSign,
  History as HistoryIcon,
  TrendingUp,
  TrendingDown,
  Users
} from 'lucide-react';
import { DateRange } from 'react-day-picker';
import { 
  format, 
  isWithinInterval, 
  parseISO, 
  startOfMonth, 
  endOfMonth, 
  startOfDay, 
  endOfDay, 
  startOfYear,
  endOfYear,
  startOfWeek
} from 'date-fns';
import { cn } from '@/lib/utils';
import { PnlReport } from './pnl-report';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { useSaaS } from '@/components/saas/saas-provider';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type PaginationState,
} from "@tanstack/react-table";
import { DataTablePagination } from "@/components/ui/data-table-pagination";

export interface PnlData {
  operatingIncome: {
    totalSales: number;
    totalVat: number;
    totalCollected: number;
  };
  costOfGoodsSold: {
    totalCogs: number;
    cogsByCategory: { [key: string]: number };
  };
  operatingExpenses: {
    totalExpenses: number;
    expenseByCategory: { [key: string]: number };
  };
  grossProfit: number;
  netIncome: number;
  sales: any[];
  expenses: any[];
  payments: any[];
  documents: any[];
}

type FilterPreset = 'today' | 'week' | 'month' | 'year';

export function ReportsClient() {
  const { toast } = useToast();
  const { tenant } = useSaaS();
  const firestore = useFirestore();

  const [date, setDate] = useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });

  const [filterPreset, setFilterPreset] = useState<FilterPreset>('month');
  const [isExporting, setIsExporting] = useState(false);
  const [viewMode, setViewMode] = useState<'dashboard' | 'official' | 'staff'>('dashboard');

  const [staffPagination, setStaffPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [ledgerPagination, setLedgerPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });

  // 1. DATA INGESTION
  const salesQuery = useMemoFirebase(() => tenant ? query(collection(firestore, 'sales_transactions'), where('tenantId', '==', tenant.id)) : null, [firestore, tenant?.id]);
  const expensesQuery = useMemoFirebase(() => tenant ? query(collection(firestore, 'expenses'), where('tenantId', '==', tenant.id)) : null, [firestore, tenant?.id]);
  const paymentsQuery = useMemoFirebase(() => tenant ? query(collection(firestore, 'payments'), where('tenantId', '==', tenant.id)) : null, [firestore, tenant?.id]);
  const docsQuery = useMemoFirebase(() => tenant ? query(collection(firestore, 'documents'), where('tenantId', '==', tenant.id)) : null, [firestore, tenant?.id]);
  const allUsersQuery = useMemoFirebase(() => tenant ? query(collection(firestore, 'users'), where('tenantIds', 'array-contains', tenant.id)) : null, [firestore, tenant?.id]);

  const { data: rawSales, isLoading: salesLoading } = useCollection(salesQuery);
  const { data: rawExpenses, isLoading: expensesLoading } = useCollection(expensesQuery);
  const { data: rawPayments, isLoading: paymentsLoading } = useCollection(paymentsQuery);
  const { data: rawDocs, isLoading: docsLoading } = useCollection(docsQuery);
  const { data: allUsers, isLoading: usersLoading } = useCollection(allUsersQuery);

  // 2. FINANCIAL ENGINE (Inc. COGS)
  const pnlData = useMemo<PnlData>(() => {
    if (!rawSales || !rawExpenses || !rawPayments || !rawDocs || !date?.from || !date?.to) {
        return { 
            operatingIncome: { totalSales: 0, totalVat: 0, totalCollected: 0 }, 
            costOfGoodsSold: { totalCogs: 0, cogsByCategory: {} }, 
            operatingExpenses: { totalExpenses: 0, expenseByCategory: {} },
            grossProfit: 0, netIncome: 0, sales: [], expenses: [], payments: [], documents: []
        };
    }
    const interval = { start: startOfDay(date.from), end: endOfDay(date.to) };
    const filteredSales = rawSales.filter(s => { try { return isWithinInterval(parseISO(s.date), interval); } catch { return false; } });
    const filteredExpenses = rawExpenses.filter(e => { try { return isWithinInterval(parseISO(e.date), interval); } catch { return false; } });
    const filteredPayments = rawPayments.filter(p => { try { return isWithinInterval(parseISO(p.date), interval); } catch { return false; } });
    const filteredDocs = rawDocs.filter(d => { try { return isWithinInterval(parseISO(d.generatedDate), interval); } catch { return false; } });

    let totalSalesValue = 0;
    let totalVatValue = 0;
    filteredSales.forEach(s => {
        totalSalesValue += (Number(s.total) || 0);
        totalVatValue += (Number(s.vatAmount) || 0);
    });

    const totalCollected = filteredPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    
    const cogsBreakdown = filteredSales.reduce((acc, sale) => {
        sale.items?.forEach((item: any) => {
            const qty = Number(item.quantity) || 1;
            const costPerUnit = Number(item.buyingPrice || item.purchasePrice || 0);
            const cogs = costPerUnit * qty;
            acc.totalCogs += cogs;
            let cat = item.type === 'asset' ? 'Hardware' : 'Other';
            acc.cogsByCategory[cat] = (acc.cogsByCategory[cat] || 0) + cogs;
        });
        return acc;
    }, { totalCogs: 0, cogsByCategory: {} as any });

    const totalExp = filteredExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const expByCat = filteredExpenses.reduce((acc, e) => {
        const cat = e.category || 'General';
        acc[cat] = (acc[cat] || 0) + Number(e.amount);
        return acc;
    }, {} as any);

    const grossProfit = totalSalesValue - cogsBreakdown.totalCogs - totalVatValue;
    const netIncome = grossProfit - totalExp;

    return {
      operatingIncome: { totalSales: totalSalesValue, totalVat: totalVatValue, totalCollected },
      costOfGoodsSold: cogsBreakdown,
      operatingExpenses: { totalExpenses: totalExp, expenseByCategory: expByCat },
      grossProfit,
      netIncome,
      sales: filteredSales,
      expenses: filteredExpenses,
      payments: filteredPayments,
      documents: filteredDocs
    };
  }, [rawSales, rawExpenses, rawPayments, rawDocs, date]);

  // 3. STAFF PRODUCTIVITY ENGINE
  const staffSummaryData = useMemo(() => {
    const staffMap: Record<string, any> = {};
    
    if (allUsers) {
        allUsers.forEach(u => {
            staffMap[u.id] = { 
                uid: u.id, name: u.name || 'Operator',
                receiptsCount: 0, receiptsValue: 0,
                invoicesCount: 0, invoicesValue: 0,
                quotesCount: 0, quotesValue: 0,
                totalValue: 0
            };
        });
    }

    pnlData.sales.forEach(sale => {
        const uid = sale.createdBy?.uid || 'system';
        if (!staffMap[uid]) {
            staffMap[uid] = { uid, name: sale.createdBy?.name || 'Operator', receiptsCount: 0, receiptsValue: 0, invoicesCount: 0, invoicesValue: 0, quotesCount: 0, quotesValue: 0, totalValue: 0 };
        }
        const isReceipt = Number(sale.balance) <= 0;
        if (isReceipt) { 
            staffMap[uid].receiptsCount += 1; 
            staffMap[uid].receiptsValue += Number(sale.total) || 0; 
        } else { 
            staffMap[uid].invoicesCount += 1; 
            staffMap[uid].invoicesValue += Number(sale.total) || 0; 
        }
        staffMap[uid].totalValue += Number(sale.total) || 0;
    });

    pnlData.documents.filter(d => d.type === 'Quotation').forEach(doc => {
        const uid = doc.createdBy?.uid || 'system';
        if (!staffMap[uid]) {
            staffMap[uid] = { uid, name: doc.createdBy?.name || 'Operator', receiptsCount: 0, receiptsValue: 0, invoicesCount: 0, invoicesValue: 0, quotesCount: 0, quotesValue: 0, totalValue: 0 };
        }
        staffMap[uid].quotesCount += 1;
        staffMap[uid].quotesValue += Number(doc.data?.total || 0);
    });

    return Object.values(staffMap).sort((a: any, b: any) => b.totalValue - a.totalValue);
  }, [pnlData.sales, pnlData.documents, allUsers]);

  // 4. TABLE COLUMNS
  const staffColumns = useMemo<ColumnDef<any>[]>(() => [
    { 
      accessorKey: "name", 
      header: "Operator", 
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-primary/5 rounded-full"><UserIcon className="h-3 w-3 text-primary" /></div>
          <span className="font-black uppercase text-[10px] tracking-tight">{row.original.name}</span>
        </div>
      ) 
    },
    { 
      accessorKey: "receiptsCount", 
      header: "Receipts", 
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-bold text-[10px] text-green-600">{row.original.receiptsCount}</span>
          <span className="text-[8px] opacity-40">KES {row.original.receiptsValue.toLocaleString()}</span>
        </div>
      ) 
    },
    { 
      accessorKey: "invoicesCount", 
      header: "Invoices", 
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-bold text-[10px] text-red-600">{row.original.invoicesCount}</span>
          <span className="text-[8px] opacity-40">KES {row.original.invoicesValue.toLocaleString()}</span>
        </div>
      ) 
    },
    { 
      accessorKey: "quotesCount", 
      header: "Quotations", 
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-bold text-[10px] text-blue-600">{row.original.quotesCount}</span>
          <span className="text-[8px] opacity-40">KES {row.original.quotesValue.toLocaleString()}</span>
        </div>
      ) 
    },
    { 
      accessorKey: "totalValue", 
      header: () => <div className="text-right">Revenue Contrib.</div>, 
      cell: ({ row }) => <div className="text-right font-black text-xs text-primary">{new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(row.original.totalValue)}</div> 
    }
  ], []);

  const ledgerColumns = useMemo<ColumnDef<any>[]>(() => [
    { 
      accessorKey: "date", 
      header: "Date", 
      cell: ({ row }) => <span className="text-[10px] font-mono font-bold opacity-40">{format(parseISO(row.original.date), 'dd/MM/yy')}</span> 
    },
    { 
      accessorKey: "label", 
      header: "Operation Details", 
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-bold uppercase text-xs truncate block max-w-xs">{row.original.label}</span>
          <div className="flex items-center gap-1 opacity-40 mt-1">
            <UserIcon className="h-2.5 w-2.5" />
            <span className="text-[8px] font-black uppercase tracking-widest">By: {row.original.createdBy?.name?.split(' ')[0] || 'System'}</span>
          </div>
        </div>
      ) 
    },
    { 
      accessorKey: "actualType", 
      header: () => <div className="text-center">Type</div>, 
      cell: ({ row }) => (
        <div className="flex justify-center">
          <Badge className={cn("text-[8px] font-black uppercase border-none", row.original.isIncome ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700")}>{row.original.actualType}</Badge>
        </div>
      ) 
    },
    { 
      id: "amount", 
      header: () => <div className="text-right">Value (KES)</div>, 
      cell: ({ row }) => <div className={cn("text-right font-black text-xs", row.original.isIncome ? "text-green-700" : "text-red-700")}>{new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(Number(row.original.total || row.original.amount))}</div> 
    }
  ], []);

  // 5. TABLE INSTANCES
  const staffTable = useReactTable({ 
    data: staffSummaryData, 
    columns: staffColumns, 
    state: { pagination: staffPagination }, 
    onPaginationChange: setStaffPagination, 
    getCoreRowModel: getCoreRowModel(), 
    getPaginationRowModel: getPaginationRowModel() 
  });
  
  const ledgerTableData = useMemo(() => [
    ...pnlData.sales.map(s => ({ ...s, isIncome: true, actualType: s.type || (Number(s.balance) > 0 ? 'Invoice' : 'Receipt'), label: s.customerName || 'Sale' })),
    ...pnlData.expenses.map(e => ({ ...e, isIncome: false, actualType: 'Expense', label: e.category || 'Expense' }))
  ].sort((a,b) => parseISO(b.date).getTime() - parseISO(a.date).getTime()), [pnlData.sales, pnlData.expenses]);
  
  const ledgerTable = useReactTable({ 
    data: ledgerTableData, 
    columns: ledgerColumns, 
    state: { pagination: ledgerPagination }, 
    onPaginationChange: setLedgerPagination, 
    getCoreRowModel: getCoreRowModel(), 
    getPaginationRowModel: getPaginationRowModel() 
  });

  const handleApplyPreset = (p: FilterPreset) => {
    setFilterPreset(p); 
    const now = new Date();
    switch(p) { 
        case 'today': setDate({ from: startOfDay(now), to: endOfDay(now) }); break; 
        case 'week': setDate({ from: startOfWeek(now), to: endOfDay(now) }); break; 
        case 'month': setDate({ from: startOfMonth(now), to: endOfMonth(now) }); break; 
        case 'year': setDate({ from: startOfYear(now), to: endOfYear(now) }); break; 
    }
  };

  const handleDownloadPdf = async () => {
    const { default: html2canvas } = await import('html2canvas'); 
    const { default: jsPDF } = await import('jspdf');
    const pages = document.querySelectorAll('.a4-pdf-page'); 
    if (!pages.length) return;
    setIsExporting(true);
    try {
        const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
        for (let i = 0; i < pages.length; i++) { 
            if (i > 0) pdf.addPage(); 
            const canvas = await html2canvas(pages[i] as HTMLElement, { scale: 3.5, useCORS: true, backgroundColor: "#ffffff" }); 
            pdf.addImage(canvas.toDataURL('image/png', 1.0), 'PNG', 0, 0, 210, 297); 
        }
        pdf.save(`Audit_Report_${format(date?.from || new Date(), 'yyyyMMdd')}.pdf`);
        toast({ title: 'Export Complete' });
    } finally { setIsExporting(false); }
  };

  if (salesLoading || expensesLoading || paymentsLoading || docsLoading || usersLoading) {
    return (
        <div className="flex h-[60vh] flex-col items-center justify-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground animate-pulse">Establishing Secure Hub Link...</p>
        </div>
    );
  }

  const formatKes = (val: number) => new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-6 pb-20">
      <PageHeader 
        title="Business Intelligence Hub" 
        description="Unified analytics for sales, costs, and staff contribution." 
        actions={
            <div className="flex flex-wrap gap-2">
                <Button variant={viewMode === 'dashboard' ? 'default' : 'outline'} onClick={() => setViewMode('dashboard')} className="h-9 font-black uppercase text-[9px]">Overview</Button>
                <Button variant={viewMode === 'official' ? 'default' : 'outline'} onClick={() => setViewMode('official')} className="h-9 font-black uppercase text-[9px]">Auditor Report</Button>
                <Button variant={viewMode === 'staff' ? 'default' : 'outline'} onClick={() => setViewMode('staff')} className="h-9 font-black uppercase text-[9px]">Staff Perf</Button>
            </div>
        }
      />

      {viewMode === 'dashboard' && (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="p-6 bg-white border-none shadow-sm ring-1 ring-black/5 flex items-center gap-4">
                    <div className="bg-green-500/10 p-3 rounded-xl"><TrendingUp className="h-6 w-6 text-green-600" /></div>
                    <div><p className="text-lg font-black">{formatKes(pnlData.netIncome)}</p><p className="text-[10px] font-bold opacity-40 uppercase">Net Profit</p></div>
                </Card>
                <Card className="p-6 bg-white border-none shadow-sm ring-1 ring-black/5 flex items-center gap-4">
                    <div className="bg-blue-600/10 p-3 rounded-xl"><ShoppingCart className="h-6 w-6 text-blue-600" /></div>
                    <div><p className="text-lg font-black">{pnlData.sales.length}</p><p className="text-[10px] font-bold opacity-40 uppercase">Total Sales</p></div>
                </Card>
                <Card className="p-6 bg-white border-none shadow-sm ring-1 ring-black/5 flex items-center gap-4">
                    <div className="bg-green-600/10 p-3 rounded-xl"><DollarSign className="h-6 w-6 text-green-600" /></div>
                    <div><p className="text-lg font-black">{formatKes(pnlData.operatingIncome.totalSales)}</p><p className="text-[10px] font-bold opacity-40 uppercase">Gross Revenue</p></div>
                </Card>
                <Card className="p-6 bg-white border-none shadow-sm ring-1 ring-black/5 flex items-center gap-4">
                    <div className="bg-red-600/10 p-3 rounded-xl"><TrendingDown className="h-6 w-6 text-red-600" /></div>
                    <div><p className="text-lg font-black">{formatKes(pnlData.costOfGoodsSold.totalCogs + pnlData.operatingExpenses.totalExpenses)}</p><p className="text-[10px] font-bold opacity-40 uppercase">Total Costs</p></div>
                </Card>
            </div>
            
            <Card className="border-none shadow-xl bg-white rounded-3xl overflow-hidden">
                <CardHeader className="bg-muted/10 border-b p-6">
                    <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                        <HistoryIcon className="h-4 w-4" /> Period Transaction Ledger
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0 overflow-x-auto">
                    <Table>
                        <TableHeader className="bg-muted/30">
                            {ledgerTable.getHeaderGroups().map(hg => (
                                <TableRow key={hg.id}>
                                    {hg.headers.map(h => (
                                        <TableHead key={h.id} className="text-[10px] font-black uppercase py-4">
                                            {flexRender(h.column.columnDef.header, h.getContext())}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {ledgerTable.getRowModel().rows.length ? (
                                ledgerTable.getRowModel().rows.map(row => (
                                    <TableRow key={row.id} className="h-14 hover:bg-muted/5 transition-colors">
                                        {row.getVisibleCells().map(cell => (
                                            <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow><TableCell colSpan={4} className="h-32 text-center opacity-30 uppercase font-black text-[10px]">No records for this period</TableCell></TableRow>
                            )}
                        </TableBody>
                    </Table>
                    <DataTablePagination table={ledgerTable} />
                </CardContent>
            </Card>
        </div>
      )}

      {viewMode === 'official' && (
        <div className="space-y-6 animate-in fade-in duration-500">
            <Card className="shadow-xl border-none ring-1 ring-black/5 bg-white overflow-hidden rounded-3xl">
                <CardHeader className="bg-muted/10 border-b py-4 px-6 flex flex-row items-center justify-between">
                    <CardTitle className="text-sm font-black uppercase flex items-center gap-2"><ReceiptText className="h-4 w-4 text-primary" /> Auditor Audit</CardTitle>
                    <div className="flex items-center gap-3">
                        <div className="flex gap-1 bg-muted/30 p-1 rounded-lg border">
                            {['today', 'week', 'month', 'year'].map((p: any) => (
                                <Button key={p} variant={filterPreset === p ? 'default' : 'ghost'} size="sm" onClick={() => handleApplyPreset(p)} className="h-7 text-[8px] font-black uppercase px-3">{p}</Button>
                            ))}
                        </div>
                        <Button onClick={handleDownloadPdf} disabled={isExporting} className="h-9 px-6 font-black uppercase text-[9px] shadow-lg">
                            {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="mr-2 h-3.5 w-3.5" />} Download PDF
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="p-8 space-y-12">
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="p-6 bg-blue-50 border-l-4 border-blue-600 rounded-xl"><p className="text-[10px] font-black text-blue-600 uppercase opacity-60">Gross Input</p><p className="text-2xl font-black">{formatKes(pnlData.operatingIncome.totalSales)}</p></div>
                        <div className="p-6 bg-red-50 border-l-4 border-red-600 rounded-xl"><p className="text-[10px] font-black text-red-600 uppercase opacity-60">COGS + OpEx</p><p className="text-2xl font-black">{formatKes(pnlData.costOfGoodsSold.totalCogs + pnlData.operatingExpenses.totalExpenses)}</p></div>
                        <div className={cn("p-6 rounded-xl border-l-4 shadow-inner", pnlData.netIncome >= 0 ? "bg-green-50 border-green-600" : "bg-red-50 border-red-600")}>
                            <p className={cn("text-[10px] font-black uppercase opacity-60", pnlData.netIncome >= 0 ? "text-green-600" : "text-red-600")}>Net Profit</p>
                            <p className="text-2xl font-black">{formatKes(pnlData.netIncome)}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
      )}

      {viewMode === 'staff' && (
        <div className="space-y-6 animate-in fade-in duration-500">
            <Card className="shadow-xl border-none ring-1 ring-black/5 bg-white overflow-hidden rounded-3xl">
                <CardHeader className="bg-muted/10 border-b py-6 px-8 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="bg-primary p-3 rounded-2xl shadow-lg"><Users className="h-6 w-6 text-white" /></div>
                        <div>
                            <CardTitle className="text-lg font-black uppercase tracking-tight">Staff Performance Audit</CardTitle>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Contribution metrics for individual accounts.</p>
                        </div>
                    </div>
                    <div className="flex gap-1 bg-muted/30 p-1 rounded-lg border">
                        {['today', 'week', 'month'].map((p: any) => (
                            <Button key={p} variant={filterPreset === p ? 'default' : 'ghost'} size="sm" onClick={() => handleApplyPreset(p)} className="h-8 text-[9px] font-black uppercase px-4">{p}</Button>
                        ))}
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto no-scrollbar">
                        <Table>
                            <TableHeader className="bg-muted/30">
                                {staffTable.getHeaderGroups().map(hg => (
                                    <TableRow key={hg.id} className="hover:bg-transparent">
                                        {hg.headers.map(h => (
                                            <TableHead key={h.id} className="text-[10px] font-black uppercase py-6 px-8">
                                                {flexRender(h.column.columnDef.header, h.getContext())}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableHeader>
                            <TableBody>
                                {staffTable.getRowModel().rows.length ? (
                                    staffTable.getRowModel().rows.map(row => (
                                        <TableRow key={row.id} className="h-16 border-b last:border-0 hover:bg-muted/5 transition-colors">
                                            {row.getVisibleCells().map(cell => (
                                                <TableCell key={cell.id} className="px-8">{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                                            ))}
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow><TableCell colSpan={5} className="h-40 text-center opacity-30 font-black uppercase text-[10px]">No staff activity logged</TableCell></TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                    <div className="px-8"><DataTablePagination table={staffTable} /></div>
                </CardContent>
            </Card>
        </div>
      )}

      <div className="fixed left-[-9999px] top-0 pointer-events-none">
        <div id="pnl-export-target" className="bg-white">
            <PnlReport data={pnlData} dateRange={date} />
        </div>
      </div>
    </div>
  );
}

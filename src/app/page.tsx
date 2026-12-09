'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, where, doc, writeBatch, getDocs, addDoc } from 'firebase/firestore';
import { useSaaS } from '@/components/saas/saas-provider';
import { PageHeader } from '@/components/layout/page-header';
import { SummaryCard } from '@/components/dashboard/summary-card';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
    DollarSign, 
    CircleAlert, 
    TrendingUp,
    Wallet,
    Download,
    Eye,
    Loader2,
    Search,
    ShoppingCart,
    Plus,
    Trash2,
    Check,
    History as HistoryIcon,
    Activity as ActivityIcon,
    Target,
    Package,
    Printer,
    Truck,
    User as UserIcon,
    Zap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
    format, 
    parseISO,
    isWithinInterval,
    startOfMonth,
    startOfWeek,
    startOfYear,
    endOfDay,
    startOfDay,
    endOfYear
} from 'date-fns';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Label } from '@/components/ui/label';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type PaginationState,
} from "@tanstack/react-table";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { InvoicePdf } from "./documents/components/pdfs/invoice-pdf";
import { ReceiptPdf } from "./documents/components/pdfs/receipt-pdf";
import { ThermalReceiptPdf } from "./documents/components/pdfs/thermal-receipt-pdf";
import { ProformaInvoicePdf } from "./documents/components/pdfs/proforma-pdf";
import { QuotationPdf } from "./documents/components/pdfs/quotation-pdf";
import { DeliveryNotePdf } from "./documents/components/pdfs/delivery-note-pdf";
import { useToast } from "@/hooks/use-toast";
import type { Document as AppDocument, DocumentType, User as AppUser, Customer, Asset } from "@/types";
import {
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    LabelList
} from 'recharts';
import { SolutionsClient } from './solutions/components/solutions-client';
import { MarketingWrapper } from '@/components/marketing/marketing-wrapper';

export default function RootPage() {
  return (
    <Suspense fallback={
        <div className="flex h-screen w-full flex-col items-center justify-center bg-[#0a0a0a] text-white">
            <div className="relative h-20 w-20 sm:h-24 sm:w-24">
                <div className="absolute inset-0 border-4 border-white/10 rounded-full" />
                <div className="absolute inset-0 border-4 border-t-white rounded-full animate-spin shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Zap className="h-6 w-6 sm:h-8 sm:w-8 text-white fill-white animate-pulse drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                </div>
            </div>
        </div>
    }>
      <RootPageContent />
    </Suspense>
  );
}

function RootPageContent() {
  const { user, isUserLoading } = useUser();
  const { tenant } = useSaaS();

  if (!isUserLoading && !user) {
      return (
        <MarketingWrapper>
          <SolutionsClient />
        </MarketingWrapper>
      );
  }

  if (isUserLoading) {
    return (
        <div className="flex h-screen w-full flex-col items-center justify-center bg-[#0a0a0a] text-white space-y-8 animate-in fade-in duration-1000">
            <div className="relative h-20 w-20 sm:h-24 sm:w-24">
                <div className="absolute inset-0 border-4 border-white/10 rounded-full" />
                <div className="absolute inset-0 border-4 border-t-white rounded-full animate-spin shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Zap className="h-6 w-6 sm:h-8 sm:w-8 text-white fill-white animate-pulse drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                </div>
            </div>
        </div>
    );
  }

  return <DashboardPage />;
}

const PriceRibbon = (props: any) => {
    const { x, y, value } = props;
    if (value === 0 || value === undefined) return null;
    const formattedValue = new Intl.NumberFormat('en-KE', { style: 'decimal', maximumFractionDigits: 0 }).format(value);
    return (
        <g>
            <rect x={x - 25} y={y - 25} width={50} height={14} rx={7} fill="#10b981" />
            <text x={x} y={y - 15} fill="white" fontSize={7} fontWeight="bold" textAnchor="middle">{formattedValue}</text>
        </g>
    );
};

function DashboardPage() {
  const { tenant } = useSaaS();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const userProfileRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<AppUser>(userProfileRef);

  useEffect(() => {
    if (userProfile?.role === 'super_admin') { router.push('/super-admin'); }
  }, [userProfile, router]);
  
  const filter = (searchParams.get('period') as TimeFilter) || 'month';
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [isExporting, setIsExporting] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<AppDocument | null>(null);
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);
  const [exportType, setExportType] = useState<'A4' | 'Thermal'>('A4');
  const [cart, setCart] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [productSearchOpen, setProductSearchOpen] = useState(false);
  const [customerSearchOpen, setCustomerSearchOpen] = useState(false);
  const [posAction, setPosAction] = useState<DocumentType | null>(null);
  const [applyVat, setApplyVat] = useState(false);
  const [configuringProduct, setConfiguringProduct] = useState<any>(null);
  const [configQty, setConfigQty] = useState('1');
  const [configPrice, setConfigPrice] = useState('');

  const salesQuery = useMemoFirebase(() => tenant ? query(collection(firestore, 'sales_transactions'), where('tenantId', '==', tenant.id)) : null, [firestore, tenant?.id]);
  const stockQuery = useMemoFirebase(() => tenant ? query(collection(firestore, 'assets'), where('tenantId', '==', tenant.id)) : null, [firestore, tenant?.id]);
  const expensesQuery = useMemoFirebase(() => tenant ? query(collection(firestore, 'expenses'), where('tenantId', '==', tenant.id)) : null, [firestore, tenant?.id]);
  const docsQuery = useMemoFirebase(() => tenant ? query(collection(firestore, 'documents'), where('tenantId', '==', tenant.id)) : null, [firestore, tenant?.id]);
  const customersQuery = useMemoFirebase(() => tenant ? query(collection(firestore, 'customers'), where('tenantId', '==', tenant.id)) : null, [firestore, tenant?.id]);

  const { data: sales, isLoading: salesLoading } = useCollection(salesQuery);
  const { data: assets, isLoading: stockLoading } = useCollection<Asset>(stockQuery);
  const { data: expenses, isLoading: expLoading } = useCollection(expensesQuery);
  const { data: documents, isLoading: docsLoading } = useCollection<AppDocument>(docsQuery);
  const { data: customers } = useCollection<Customer>(customersQuery);

  const companyRef = useMemoFirebase(() => tenant?.id ? doc(firestore, 'companies', tenant.id) : null, [firestore, tenant?.id]);
  const { data: workspaceProfile } = useDoc(companyRef);

  const isGlobalLoading = salesLoading || stockLoading || expLoading || docsLoading || isProfileLoading;

  const lowStockCount = useMemo(() => assets ? assets.filter(a => a.status === 'Available' && a.currentStock <= (a.minStock || 5)).length : 0, [assets]);

  const stats = useMemo(() => {
    if (!sales || !assets || !expenses || !documents) return null;
    const now = new Date();
    let interval: { start: Date; end: Date };
    switch (filter) {
        case 'today': interval = { start: startOfDay(now), end: endOfDay(now) }; break;
        case 'week': interval = { start: startOfWeek(now), end: endOfDay(now) }; break;
        case 'month': interval = { start: startOfMonth(now), end: endOfDay(now) }; break;
        case 'year': interval = { start: startOfYear(now), end: endOfYear(now) }; break;
        default: interval = { start: startOfMonth(now), end: endOfDay(now) };
    }
    const filteredSales = sales.filter(s => { try { return isWithinInterval(parseISO(s.date), interval); } catch { return false; } });
    const filteredExp = expenses.filter(e => { try { return isWithinInterval(parseISO(e.date), interval); } catch { return false; } });
    let filteredDocs = documents.filter(d => { try { return isWithinInterval(parseISO(d.generatedDate), interval); } catch { return false; } });
    if (ledgerSearch.trim()) { filteredDocs = filteredDocs.filter(d => (d.relatedTo || '').toLowerCase().includes(ledgerSearch.toLowerCase())); }
    const totalRevenue = filteredSales.reduce((acc, s) => acc + (Number(s.total) || 0), 0);
    const totalCost = filteredSales.reduce((acc, s) => acc + (s.items?.reduce((c: number, i: any) => c + (Number(i.buyingPrice || 0) * (Number(i.quantity) || 1)), 0) || 0), 0);
    const totalExpenses = filteredExp.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const totalProfit = totalRevenue - (totalExpenses + totalCost);
    const totalDebt = sales.filter(s => (Number(s.balance) || 0) > 0).reduce((acc, s) => acc + (Number(s.balance) || 0), 0);
    return { totalRevenue, totalProfit, totalExpenses, totalDebt, items: [...filteredDocs].sort((a,b) => parseISO(b.generatedDate).getTime() - parseISO(a.generatedDate).getTime()) };
  }, [sales, assets, expenses, documents, filter, ledgerSearch]);

  const performanceStats = useMemo(() => {
    if (!sales || !expenses) return [];
    const now = new Date();
    const periods = [
        { label: 'Today', start: startOfDay(now), end: endOfDay(now) }, 
        { label: 'Week', start: startOfWeek(now), end: endOfDay(now) }, 
        { label: 'Month', start: startOfMonth(now), end: endOfDay(now) }, 
        { label: 'Year', start: startOfYear(now), end: endOfYear(now) }
    ];
    return periods.map(p => { const pSales = sales.filter(s => { try { return isWithinInterval(parseISO(s.date), p); } catch { return false; } }); return { name: p.label, Revenue: pSales.reduce((acc, s) => acc + (Number(s.total) || 0), 0) }; });
  }, [sales, expenses]);

  const handleOpenConfigDialog = (product: any) => { setConfiguringProduct(product); setConfigQty('1'); setConfigPrice(String(product.sellingPrice || 0)); setProductSearchOpen(false); };
  const handleAddToCart = () => { if (!configuringProduct) return; const qty = parseInt(configQty) || 1; const price = parseFloat(configPrice) || 0; const existing = cart.find(i => i.id === configuringProduct.id); if (existing) { setCart(cart.map(i => i.id === configuringProduct.id ? { ...i, quantity: existing.quantity + qty, total: (existing.quantity + qty) * price, sellingPrice: price } : i)); } else { setCart([...cart, { id: configuringProduct.id, name: configuringProduct.model || configuringProduct.name, quantity: qty, sellingPrice: price, total: qty * price, buyingPrice: configuringProduct.purchasePrice || 0 }]); } setConfiguringProduct(null); };
  const cartSubtotal = cart.reduce((acc, i) => acc + i.total, 0); const cartVat = applyVat ? cartSubtotal * 0.16 : 0; const cartTotal = cartSubtotal + cartVat;

  const handleFinishSale = async () => {
    if (!tenant || !user || !selectedCustomer || cart.length === 0 || !posAction) return;
    setIsProcessing(true);
    try {
        const batch = writeBatch(firestore); const timestamp = new Date().toISOString(); const typeCount = documents?.filter(d => d.type === posAction).length || 0; const docTitle = `${posAction} #${String(typeCount + 1).padStart(3, '0')}`;
        const documentDataPayload = { tenantId: tenant.id, type: posAction, title: docTitle, generatedDate: timestamp, relatedTo: selectedCustomer.name, data: { items: cart.map(i => ({ ...i, productId: i.id, type: 'asset' })), subtotal: cartSubtotal, vat: cartVat, total: cartTotal, amountPaid: posAction === 'Receipt' ? cartTotal : 0, balance: posAction === 'Receipt' ? 0 : cartTotal, customer: selectedCustomer, applyVat, invoiceNumber: docTitle, paymentMethod: 'Cash', workspace: workspaceProfile ? { name: workspaceProfile.name || '', address: workspaceProfile.address || '', phone: workspaceProfile.phone || '', email: workspaceProfile.email || '', logoUrl: workspaceProfile.logoUrl || null } : null }, createdAt: timestamp, createdBy: { uid: user.uid, name: user.displayName || 'User' } };
        const docRef = doc(collection(firestore, 'documents')); batch.set(docRef, documentDataPayload);
        if (posAction === 'Receipt' || posAction === 'Invoice') {
            const saleRef = doc(collection(firestore, 'sales_transactions')); batch.set(saleRef, { tenantId: tenant.id, date: timestamp, customerId: selectedCustomer.id, customerName: selectedCustomer.name, invoiceNumber: docTitle, items: cart.map(i => ({ ...i, productId: i.id, type: 'asset' })), subtotal: cartSubtotal, vatAmount: cartVat, total: cartTotal, amountPaid: posAction === 'Receipt' ? cartTotal : 0, balance: posAction === 'Receipt' ? 0 : cartTotal, status: posAction === 'Receipt' ? 'Paid' : 'Credit', paymentMethod: 'Cash', documentId: docRef.id, createdAt: timestamp, createdBy: { uid: user.uid, name: user.displayName || 'User' } });
            for (const item of cart) { const productRef = doc(firestore, 'assets', item.id); const currentProduct = assets?.find(p => p.id === item.id); if (currentProduct) batch.update(productRef, { quantity: (currentProduct.quantity || 0) - item.quantity, updatedAt: timestamp }); }
        }
        await batch.commit(); setCart([]); setSelectedCustomer(null); setPosAction(null); toast({ title: `Transaction Processed` });
    } catch (e: any) { toast({ variant: 'destructive', title: "Process Failed" }); } finally { setIsProcessing(false); }
  };

  const handleDownloadPdf = async (docObj: AppDocument, type: 'A4' | 'Thermal' = 'A4') => {
    setIsExporting(true); setExportType(type); const { default: html2canvas } = await import('html2canvas'); const { default: jsPDF } = await import('jspdf'); setSelectedDocument(docObj); setIsPdfPreviewOpen(true);
    await new Promise(r => setTimeout(r, 1200));
    try {
        const isThermal = type === 'Thermal'; const pages = document.querySelectorAll('.a4-pdf-page'); const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: isThermal ? [80, 297] : 'a4' });
        if (pages.length === 0) { const element = document.getElementById('dashboard-pdf-target'); if (!element) throw new Error("Target not found"); const canvas = await html2canvas(element, { scale: 3.5, useCORS: true, backgroundColor: "#ffffff" }); const imgData = canvas.toDataURL('image/png', 1.0); if (isThermal) pdf.addImage(imgData, 'PNG', 0, 0, 80, canvas.height * 0.264583 / 3.5); else pdf.addImage(imgData, 'PNG', 0, 0, 210, 297); } else { for (let i = 0; i < pages.length; i++) { if (i > 0) pdf.addPage(); const canvas = await html2canvas(pages[i] as HTMLElement, { scale: 3.5, useCORS: true, backgroundColor: "#ffffff" }); pdf.addImage(canvas.toDataURL('image/png', 1.0), 'PNG', 0, 0, 210, 297); } }
        pdf.save(`DOC_${docObj.title.replace(/\s+/g, '_')}.pdf`);
    } finally { setIsPdfPreviewOpen(false); setIsExporting(false); }
  };

  const handleGenerateDelivery = async (originDoc: AppDocument) => {
    if (!tenant || !user) return; setIsProcessing(true);
    try {
        const timestamp = new Date().toISOString(); const typeCount = documents?.filter(d => d.type === 'DeliveryNote').length || 0; const docTitle = `Delivery Note #${String(typeCount + 1).padStart(3, '0')}`;
        const deliveryData = { ...originDoc.data, type: 'DeliveryNote', title: docTitle, generatedDate: timestamp };
        await addDoc(collection(firestore, 'documents'), { tenantId: tenant.id, type: 'DeliveryNote', title: docTitle, generatedDate: timestamp, relatedTo: originDoc.relatedTo, data: deliveryData, createdAt: timestamp, createdBy: { uid: user.uid, name: user.displayName || 'User' } });
        toast({ title: "Delivery Note Generated" });
    } catch (e) { toast({ variant: 'destructive', title: "Failed to generate" }); } finally { setIsProcessing(false); }
  };

  const renderPdfPreview = () => {
    if (!selectedDocument) return null;
    if (exportType === 'Thermal' && (selectedDocument.type === 'Receipt' || selectedDocument.type === 'Invoice')) { return <ThermalReceiptPdf document={selectedDocument} />; }
    const props = { document: selectedDocument };
    switch(selectedDocument.type) { case 'Invoice': return <InvoicePdf {...props} />; case 'Receipt': return <ReceiptPdf {...props} />; case 'Proforma': return <ProformaInvoicePdf {...props} />; case 'Quotation': return <QuotationPdf {...props} />; case 'DeliveryNote': return <DeliveryNotePdf {...props} />; default: return null; }
  };

  const tableColumns = useMemo<ColumnDef<any>[]>(() => [
    { accessorKey: "generatedDate", header: "Date", cell: ({ row }) => <span className="text-[9px] font-bold">{row.original.generatedDate ? format(parseISO(row.original.generatedDate), 'dd MMM HH:mm') : '--'}</span> },
    { accessorKey: "relatedTo", header: "Client & Operator", cell: ({ row }) => (<div className="flex flex-col overflow-hidden"><span className="text-[9px] font-black uppercase truncate block max-w-[120px]">{row.original.relatedTo || 'Walk-in'}</span><div className="flex items-center gap-1 opacity-40 mt-0.5"><UserIcon className="h-2 w-2" /><span className="text-[7px] font-bold uppercase">{row.original.createdBy?.name?.split(' ')[0] || 'System'}</span></div></div>) },
    { accessorKey: "type", header: "Type", cell: ({ row }) => <Badge className="text-[7px] font-bold h-3.5 px-1.5 border-none bg-primary/5 text-primary">{row.original.type}</Badge> },
    { accessorKey: "total", header: () => <div className="text-right">Amt</div>, cell: ({ row }) => <div className="text-right font-bold text-[10px]">{Number(row.original.data?.total || 0).toLocaleString()}</div> },
    { id: "actions", header: () => <div className="text-right pr-2">Ops</div>, cell: ({ row }) => (
        <div className="flex justify-end gap-1.5 pr-2">
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setExportType('A4'); setSelectedDocument(row.original); setIsPdfPreviewOpen(true); }}><Eye className="h-3 w-3" /></Button>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDownloadPdf(row.original, 'A4')}><Download className="h-3 w-3" /></Button>
            {(row.original.type === 'Receipt' || row.original.type === 'Invoice') && (
                <Button variant="ghost" size="icon" className="h-6 w-6 text-primary" title="Thermal Receipt" onClick={() => handleDownloadPdf(row.original, 'Thermal')}><Printer className="h-3 w-3" /></Button>
            )}
            {['Invoice', 'Receipt'].includes(row.original.type) && (
                <Button variant="ghost" size="icon" className="h-6 w-6 text-orange-600" title="Dispatch Note" onClick={() => handleGenerateDelivery(row.original)}><Truck className="h-3 w-3" /></Button>
            )}
        </div>
    ) }
  ], []);

  const activityTable = useReactTable({ data: stats?.items || [], columns: tableColumns, state: { pagination }, onPaginationChange: setPagination, getCoreRowModel: getCoreRowModel(), getPaginationRowModel: getPaginationRowModel() });
  const formatKes = (val: number) => new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-4 sm:space-y-6 px-1 sm:px-0 max-w-[1600px] mx-auto overflow-x-hidden">
      <PageHeader title={`Hello, ${userProfile?.name?.split(' ')[0] || 'Partner'}`} />
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-6">
          <SummaryCard title="Revenue" value={stats ? formatKes(stats.totalRevenue) : '...'} icon={DollarSign} />
          <SummaryCard title="Profit" value={stats ? formatKes(stats.totalProfit) : '...'} icon={TrendingUp} />
          <SummaryCard title="Expenses" value={stats ? formatKes(stats.totalExpenses) : '...'} icon={Wallet} className="border-l-2 border-l-red-500" />
          <SummaryCard title="Owed" value={stats ? formatKes(stats.totalDebt) : '...'} icon={CircleAlert} />
          <SummaryCard title="Low Stock" value={lowStockCount} icon={Package} className={cn("transition-all", lowStockCount > 0 ? "border-l-4 border-l-red-600 bg-red-50/50" : "")} description={lowStockCount > 0 ? "Items need restock" : "Inventory healthy"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-10 gap-4 sm:gap-8 items-stretch">
          {/* Insights Dashboard - 60% */}
          <div className="lg:col-span-6 flex flex-col h-full">
            <Card className="shadow-xl border-none ring-1 ring-black/5 bg-card overflow-hidden rounded-xl sm:rounded-[2rem] flex flex-col h-full">
                <CardHeader className="p-3 sm:p-6 border-b-0 flex flex-row items-center gap-3">
                    <div className="bg-[#4f46e5] p-2 rounded-lg shadow-lg">
                        <ActivityIcon className="h-4 w-4 text-white" />
                    </div>
                    <CardTitle className="text-sm sm:text-lg font-bold">Insights Dashboard</CardTitle>
                </CardHeader>
                <CardContent className="p-0 flex-grow">
                    <div className="h-[250px] sm:h-[400px] w-full px-2">
                        {mounted ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={performanceStats} margin={{ top: 20, right: 10, left: -30, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorRev" x1="0" x1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.05} />
                                    <XAxis dataKey="name" fontSize={8} axisLine={false} tickLine={false} />
                                    <YAxis fontSize={8} axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '9px' }} />
                                    <Area type="monotone" dataKey="Revenue" stroke="#4f46e5" fillOpacity={1} fill="url(#colorRev)" strokeWidth={2}>
                                        <LabelList dataKey="Revenue" content={PriceRibbon} />
                                    </Area>
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full w-full flex items-center justify-center opacity-20"><Loader2 className="h-8 w-8 animate-spin" /></div>
                        )}
                    </div>
                </CardContent>
            </Card>
          </div>

          {/* Quick Sell - 40% */}
          <div className="lg:col-span-4 flex flex-col h-full">
            <Card className="shadow-2xl border-none ring-1 ring-black/5 bg-card overflow-hidden rounded-xl sm:rounded-[2rem] flex flex-col h-full">
                <CardHeader className="bg-primary/5 border-b p-3 sm:p-5 flex flex-row items-center justify-between">
                    <CardTitle className="text-xs font-bold flex items-center gap-2">
                        <ShoppingCart className="h-4 w-4" /> Quick Sell
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-3 sm:p-6 space-y-4 flex-grow overflow-y-auto no-scrollbar">
                    <div className="grid grid-cols-3 gap-1.5">
                        {['Receipt', 'Invoice', 'Quotation'].map(type => (
                            <Button key={type} variant={posAction === type ? 'default' : 'outline'} onClick={() => setPosAction(type as DocumentType)} className="h-8 text-[8px] font-bold rounded-lg border-2 px-0">
                                {type === 'Quotation' ? 'Quote' : type}
                            </Button>
                        ))}
                    </div>
                    <Popover open={customerSearchOpen} onOpenChange={setCustomerSearchOpen}>
                        <PopoverTrigger asChild disabled={!posAction}>
                            <Button variant="outline" className="w-full h-10 justify-between text-[9px] font-bold bg-background border-2 rounded-lg">
                                <span className="truncate">{selectedCustomer ? selectedCustomer.name : '1. Link Account'}</span>
                                <Search className="h-3 w-3 opacity-20" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[280px] p-0" align="start">
                            <Command>
                                <CommandInput placeholder="Find client..." />
                                <CommandList>
                                    <CommandEmpty>No results.</CommandEmpty>
                                    <CommandGroup>
                                        {customers?.slice(0, 20).map(c => (
                                            <CommandItem key={c.id} onSelect={() => { setSelectedCustomer({ id: c.id, name: c.name }); setCustomerSearchOpen(false); }} className="p-3 font-bold text-[10px]">
                                                {c.name}
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                    <Popover open={productSearchOpen} onOpenChange={setProductSearchOpen}>
                        <PopoverTrigger asChild disabled={!selectedCustomer}>
                            <Button variant="outline" className="w-full h-10 justify-between text-[9px] font-bold bg-background border-2 rounded-lg">
                                <span className="truncate">2. Add Hardware</span>
                                <Plus className="h-3 w-3 opacity-20" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[280px] p-0" align="start">
                            <Command>
                                <CommandInput placeholder="Search inventory..." />
                                <CommandList>
                                    <CommandEmpty>Out of stock.</CommandEmpty>
                                    <CommandGroup>
                                        {assets?.filter(p => (p.quantity || 0) > 0).map(p => (
                                            <CommandItem key={p.id} onSelect={() => handleOpenConfigDialog(p)} className="p-3">
                                                <div className="flex justify-between w-full font-bold text-[9px]">
                                                    <span>{p.model}</span>
                                                    <span className="text-primary">{p.sellingPrice?.toLocaleString()}</span>
                                                </div>
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                    <div className="min-h-[100px] border-2 border-dashed rounded-xl p-2 bg-muted/5 flex flex-col gap-2 max-h-[150px] overflow-y-auto no-scrollbar">
                        {cart.length > 0 ? cart.map(item => (
                            <div key={item.id} className="flex justify-between items-center p-2 bg-white rounded-lg shadow-sm border border-black/5">
                                <div className="overflow-hidden">
                                    <p className="text-[9px] font-bold truncate">{item.name}</p>
                                    <p className="text-[7px] font-medium opacity-40">{item.quantity} Unit(s)</p>
                                </div>
                                <button onClick={() => setCart(cart.filter(i => i.id !== item.id))} className="text-muted-foreground">
                                    <Trash2 className="h-3 w-3" />
                                </button>
                            </div>
                        )) : (
                            <div className="flex-grow flex flex-col items-center justify-center opacity-10 py-6">
                                <Target className="h-6 w-6 mb-1" />
                                <p className="text-[7px] font-bold">Basket Empty</p>
                            </div>
                        )}
                    </div>
                    <div className="pt-3 border-t space-y-3">
                        <div className="flex justify-between items-end">
                            <span className="text-[8px] font-bold opacity-40 uppercase tracking-wide">Net Payable</span>
                            <span className="text-xl font-bold tracking-tighter">{formatKes(cartTotal)}</span>
                        </div>
                        <Button onClick={handleFinishSale} className="w-full h-12 text-[10px] font-bold uppercase tracking-widest shadow-xl rounded-xl" disabled={isProcessing || cart.length === 0 || !selectedCustomer || !posAction}>
                            {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : `Execute ${posAction || 'Entry'}`}
                        </Button>
                    </div>
                </CardContent>
            </Card>
          </div>

          {/* Activity Feed - Full Width */}
          <div className="lg:col-span-10">
            <Card className="shadow-xl border-none ring-1 ring-black/5 overflow-hidden rounded-xl sm:rounded-[2rem]">
                <CardHeader className="p-3 sm:p-6 border-b flex flex-row items-center justify-between">
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                        <HistoryIcon className="h-4 w-4" /> Activity Feed
                    </CardTitle>
                    <div className="relative">
                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 opacity-20" />
                        <Input placeholder="Filter..." value={ledgerSearch} onChange={e => setLedgerSearch(e.target.value)} className="pl-6 h-7 text-[8px] font-bold w-32 sm:w-48 bg-muted/20" />
                    </div>
                </CardHeader>
                <CardContent className="p-0 overflow-x-auto">
                    {isGlobalLoading ? (
                        <div className="p-20 text-center animate-pulse font-black uppercase text-[10px] tracking-widest opacity-20">Refreshing Log...</div>
                    ) : (
                        <Table>
                            <TableHeader className="bg-muted/10">
                                <TableRow className="hover:bg-transparent">
                                    {activityTable.getHeaderGroups().length > 0 && activityTable.getHeaderGroups()[0].headers.map(h => (
                                        <TableHead key={h.id} className="text-[8px] font-bold py-2 px-3">{flexRender(h.column.columnDef.header, h.getContext())}</TableHead>
                                    ))}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {activityTable.getRowModel().rows.map(row => (
                                    <TableRow key={row.id} className="h-10 border-b hover:bg-muted/5 transition-colors">
                                        {row.getVisibleCells().map(cell => (<TableCell key={cell.id} className="py-1 px-3">{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>))}
                                    </TableRow>
                                ))}
                                {activityTable.getRowModel().rows.length === 0 && (
                                    <TableRow><TableCell colSpan={tableColumns.length} className="h-32 text-center opacity-30 font-black uppercase text-[10px]">No records found</TableCell></TableRow>
                                )}
                            </TableBody>
                        </Table>
                    )}
                    <DataTablePagination table={activityTable} />
                </CardContent>
            </Card>
          </div>
      </div>

      <div className="fixed left-[-9999px] top-0 pointer-events-none">
        <div id="dashboard-pdf-target" className="bg-white">
            {renderPdfPreview()}
        </div>
      </div>

      <Dialog open={!!configuringProduct} onOpenChange={(o) => !o && setConfiguringProduct(null)}>
        <DialogContent className="w-[98vw] sm:max-w-md p-4 border-none shadow-2xl rounded-xl">
            <DialogHeader><DialogTitle className="text-sm font-bold">Item Configuration</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                        <Label className="text-[8px] font-bold uppercase opacity-60">Qty</Label>
                        <Input type="number" value={configQty} onChange={e => setConfigQty(e.target.value)} className="h-14 text-lg font-black w-full" />
                    </div>
                    <div className="space-y-1">
                        <Label className="text-[8px] font-bold uppercase opacity-60">Rate</Label>
                        <Input type="number" value={configPrice} onChange={e => setConfigPrice(e.target.value)} className="h-14 text-lg font-black border-primary w-full" />
                    </div>
                </div>
                <Button className="w-full h-12 font-bold uppercase text-[10px] tracking-widest shadow-xl rounded-xl" onClick={handleAddToCart}>Apply to Basket</Button>
            </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isPdfPreviewOpen} onOpenChange={setIsPdfPreviewOpen}>
        <DialogContent className="w-[100vw] sm:max-w-5xl h-[100vh] sm:h-[95vh] flex flex-col p-0 border-none shadow-none bg-transparent">
            <DialogHeader className="p-3 sm:p-6 bg-white border-b no-print flex flex-row items-center justify-between shrink-0">
                <DialogTitle className="text-sm sm:text-xl font-bold">Document Hub</DialogTitle>
                <Button variant="outline" size="sm" onClick={() => handleDownloadPdf(selectedDocument!, exportType)} className="h-8 font-bold uppercase text-[8px] tracking-widest border-2">
                    {isExporting ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Download className="h-3 w-3 mr-1" />} Save PDF
                </Button>
            </DialogHeader>
            <div className="flex-grow overflow-auto bg-slate-400/30 flex justify-center p-2">
                <div id="dashboard-pdf-target" className={cn("shrink-0 relative origin-top scale-[0.4] sm:scale-[0.7] md:scale-100 bg-white shadow-2xl", exportType === 'Thermal' ? "w-[80mm] h-fit" : "")}>
                    {renderPdfPreview()}
                </div>
            </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

type TimeFilter = 'today' | 'week' | 'month' | 'year';
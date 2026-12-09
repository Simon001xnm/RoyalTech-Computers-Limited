'use client';

import type { Document as AppDocument } from "@/types";
import { format } from "date-fns";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useSaaS } from '@/components/saas/saas-provider';
import { numberToWords, cn } from "@/lib/utils";
import { useMemo } from 'react';

/**
 * @fileOverview Compact High-Fidelity Dynamic Paginated Invoice
 */

// CALIBRATED HEIGHT CONSTANTS (Pixels)
const PAGE_HEIGHT = 1123;   
const HEADER_P1 = 450;      
const HEADER_PX = 150;      
const TABLE_HEADER = 50;    
const FOOTER_RESERVE = 200; 
const ROW_BASE = 44;        
const SUMMARY_BLOCK = 400;  
const CHARS_PER_LINE = 50;   

export function InvoicePdf({ document: docSnapshot }: { document: AppDocument }) {
  const { tenant } = useSaaS();
  const firestore = useFirestore();
  
  const companyRef = useMemoFirebase(() => 
    tenant?.id ? doc(firestore, 'companies', tenant.id) : null,
    [firestore, tenant?.id]
  );
  const { data: liveCompany } = useDoc(companyRef);

  if (!docSnapshot?.data) return <div className="p-10 text-center font-bold text-black border-4 border-black uppercase">ERROR: DOCUMENT_DATA_MISSING</div>;

  const data = docSnapshot.data;
  const workspace = data.workspace || liveCompany;
  const items = data.items || [];
  
  const customer = data.customer || {
    name: data.customerName || 'VALUED CLIENT',
    phone: data.customerPhone || '',
    email: data.customerEmail || '',
    address: data.customerAddress || 'Nairobi, Kenya'
  };

  const subtotal = Number(data.subtotal || 0);
  const vat = Number(data.vat || 0);
  const previousBalance = Number(data.previousBalance || 0);
  const currentTotal = Number(data.total || (subtotal + vat));
  const amountPaid = Number(data.amountPaid || 0);
  const balanceToday = currentTotal - amountPaid;
  const totalAmountDue = balanceToday + previousBalance;

  const formatCurrency = (value: number | undefined) => {
    return new Intl.NumberFormat("en-KE", {
      style: "decimal",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value || 0);
  };
  
  const invoiceNo = (docSnapshot.title || '').includes('#') 
    ? docSnapshot.title.split('#').pop() 
    : (docSnapshot.id || 'TEMP').slice(0, 5).toUpperCase();

  const primaryBlue = "#1e3a8a";

  const bizName = workspace?.name || 'MATESH TECHNOLOGIES LIMITED';
  const prefix = workspace?.invoicePrefix || 'INV';
  
  const dynamicFontClass = useMemo(() => {
    const len = bizName.length;
    if (len > 30) return 'text-[18px]';
    if (len > 22) return 'text-[24px]';
    if (len > 15) return 'text-[30px]';
    return 'text-[36px]';
  }, [bizName]);

  const pages = useMemo(() => {
    if (items.length <= 7) return [items];

    const calculatedPages: any[][] = [];
    let currentPageItems: any[] = [];
    let currentHeightUsed = HEADER_P1 + TABLE_HEADER + FOOTER_RESERVE;

    items.forEach((item: any, idx: number) => {
        const isLastItem = idx === items.length - 1;
        const descText = (item.name || item.description || "");
        const lines = Math.max(1, Math.ceil(descText.length / CHARS_PER_LINE));
        const itemHeight = ROW_BASE + (lines > 1 ? (lines - 1) * 18 : 0);

        const totalsSpace = isLastItem ? SUMMARY_BLOCK : 0;
        const spaceNeeded = itemHeight + totalsSpace;

        if (currentHeightUsed + spaceNeeded > PAGE_HEIGHT && currentPageItems.length > 0) {
            calculatedPages.push(currentPageItems);
            currentPageItems = [item];
            currentHeightUsed = HEADER_PX + TABLE_HEADER + FOOTER_RESERVE + itemHeight + totalsSpace;
        } else {
            currentPageItems.push(item);
            currentHeightUsed += itemHeight;
        }
    });

    if (currentPageItems.length > 0) calculatedPages.push(currentPageItems);
    return calculatedPages;
  }, [items]);

  return (
    <div className="flex flex-col items-center gap-0 bg-slate-200 p-0 no-scrollbar">
      {pages.map((pageItems, pageIdx) => (
        <div 
            key={pageIdx} 
            className="a4-pdf-page p-[10mm] font-sans text-black bg-white w-[210mm] h-[297mm] flex flex-col box-border shadow-2xl relative overflow-hidden"
        >
          {pageIdx === 0 ? (
            <header className="flex justify-between items-start mb-6 pb-6 border-b">
                <div className="flex items-center gap-6 flex-1 overflow-hidden py-4">
                  {workspace?.logoUrl ? (
                      <img src={workspace.logoUrl} alt="Logo" className="h-28 w-auto object-contain shrink-0" crossOrigin="anonymous" />
                  ) : (
                      <div className="h-24 w-24 bg-gray-50 flex items-center justify-center text-[12px] font-black border-2 border-dashed border-gray-200 text-gray-300 shrink-0">LOGO</div>
                  )}
                  <div className="flex-1 overflow-hidden py-2">
                    <h1 className={cn(
                        "font-black uppercase tracking-tighter leading-tight text-black whitespace-nowrap",
                        dynamicFontClass
                    )} style={{ color: primaryBlue }}>
                      {bizName}
                    </h1>
                  </div>
                </div>
                
                <div className="text-right ml-4 space-y-1 shrink-0 pt-4">
                    <p className="text-[10px] font-bold leading-tight uppercase text-black">{workspace?.address || 'Nairobi, Kenya'}</p>
                    <p className="text-[10px] font-bold text-black">Tel: {workspace?.phone || 'N/A'}</p>
                    <div className="pt-2">
                        <p className="text-[12px] font-black uppercase" style={{ color: primaryBlue }}>{prefix} NO: #{invoiceNo}</p>
                        <p className="text-[10px] font-bold text-black opacity-50 uppercase">Date: {format(new Date(docSnapshot.generatedDate), "dd MMM yyyy")}</p>
                    </div>
                </div>
            </header>
          ) : (
            <div className="mb-6 border-b pb-4 flex justify-between items-end">
                <p className="text-[12px] font-black uppercase opacity-40 tracking-widest text-black">{prefix} Continued: #{invoiceNo}</p>
                <p className="text-[11px] font-black text-black">Page {pageIdx + 1}</p>
            </div>
          )}

          {pageIdx === 0 && (
            <div className="grid grid-cols-[60%_40%] gap-0 mb-6 border-b pb-6">
                <div className="pr-8 space-y-5">
                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-1.5">
                            <p className="text-[9px] font-black uppercase text-blue-800 tracking-widest">Billing From</p>
                            <p className="text-[11px] font-black uppercase leading-tight text-black">{bizName}</p>
                            <p className="text-[10px] font-medium text-black opacity-60 uppercase leading-tight">{workspace?.address || 'Kenya'}</p>
                        </div>
                        <div className="space-y-1.5">
                            <p className="text-[9px] font-black uppercase text-blue-800 tracking-widest">Billing To</p>
                            <p className="text-[11px] font-black uppercase leading-tight text-black">{customer.name}</p>
                            <p className="text-[10px] font-medium text-black opacity-60 uppercase leading-tight">{customer.address || 'Nairobi, Kenya'}</p>
                            <p className="text-[10px] font-bold text-black">{customer.phone}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div className="p-3 bg-slate-50 border rounded-lg border-black/5">
                          <p className="text-[8px] font-black uppercase text-blue-900/60 tracking-widest mb-1.5">Bank Payment</p>
                          <p className="text-[10px] font-black text-black leading-tight uppercase">{workspace?.bankName || 'BANK DTB'}; NAME-{workspace?.bankAccName || bizName}</p>
                          <p className="text-[11px] font-black uppercase text-black">ACC NO: {workspace?.bankAccNo || '0084976001'}</p>
                      </div>
                      <div className="p-3 bg-slate-50 border rounded-lg border-black/5">
                          <p className="text-[8px] font-black uppercase text-blue-900/60 tracking-widest mb-1.5">Lipan Na M-Pesa</p>
                          {workspace?.paybillNumber ? (
                             <>
                                <p className="text-[10px] font-black text-black">PAYBILL NO: {workspace.paybillNumber}</p>
                                <p className="text-[11px] font-black text-black">ACC NO: {workspace.paybillAccount || '5084975001'}</p>
                             </>
                          ) : workspace?.tillNumber ? (
                              <p className="text-[11px] font-black text-black">TILL NO: {workspace.tillNumber}</p>
                          ) : (
                              <p className="text-[10px] font-black text-black">NO MPESA SET</p>
                          )}
                      </div>
                    </div>
                </div>
                <div className="bg-blue-50/40 p-5 flex flex-col justify-center border-l border-black/5 rounded-r-xl">
                    <p className="text-[11px] font-black text-black uppercase tracking-widest mb-2">Net Balance Due</p>
                    <div className="pb-3">
                        <p className="text-[26px] font-black tracking-tighter leading-none" style={{ color: primaryBlue }}>KES {formatCurrency(totalAmountDue)}</p>
                    </div>
                    <div className="mt-2 pt-3 border-t border-blue-200">
                        <p className="text-[10px] font-bold uppercase tracking-tight text-black">Term: <span className="font-black">DUE ON RECEIPT</span></p>
                    </div>
                </div>
            </div>
          )}

          <div className="flex-grow overflow-hidden flex flex-col pb-12">
            <table className="w-full border-collapse">
                <thead>
                    <tr className="text-left text-white" style={{ backgroundColor: primaryBlue }}>
                        <th className="p-3 font-black text-[10px] uppercase w-12 text-center">Ref</th>
                        <th className="p-3 font-black text-[10px] uppercase">Description & Specifications</th>
                        <th className="p-3 text-center font-black text-[10px] uppercase w-20">Qty</th>
                        <th className="p-3 text-right font-black text-[10px] uppercase w-36">Unit Price</th>
                        <th className="p-3 text-right font-black text-[10px] uppercase w-40">Total</th>
                    </tr>
                </thead>
                <tbody>
                    {pageItems.map((item: any, idx: number) => {
                        const unitPrice = Number(item.sellingPrice || item.price || item.unitPrice || 0);
                        const qty = Number(item.quantity || 1);
                        const rowTotal = unitPrice * qty;
                        const itemNumber = pages.slice(0, pageIdx).reduce((acc, p) => acc + p.length, 0) + idx + 1;
                        return (
                            <tr key={idx} className="border-b border-gray-100 last:border-0 h-12">
                                <td className="p-3 text-[11px] font-black text-center text-black opacity-20">{itemNumber.toString().padStart(2, '0')}</td>
                                <td className="p-3">
                                    <p className="font-black uppercase leading-tight text-[12px] tracking-tight text-black">{item.name || item.description}</p>
                                    {item.serialNumber && <p className="text-[9px] text-gray-400 font-mono mt-1 uppercase tracking-tighter">S/N: {item.serialNumber}</p>}
                                </td>
                                <td className="p-3 text-center font-black text-[11px] text-black">{qty}</td>
                                <td className="p-3 text-right tabular-nums font-bold text-[11px] text-black opacity-70">{formatCurrency(unitPrice)}</td>
                                <td className="p-3 text-right tabular-nums font-black text-[12px] text-black">{formatCurrency(rowTotal)}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
          </div>

          <footer className="mt-auto pt-6 border-t border-gray-100 bg-white">
             {pageIdx === pages.length - 1 && (
                <div className="mb-6 pt-4 border-t-2 border-black/5">
                    <div className="flex justify-between items-start gap-12">
                        <div className="flex-1 space-y-4">
                            <div className="p-4 bg-slate-50 border rounded-xl">
                                <p className="text-[9px] font-black uppercase text-blue-900/40 tracking-widest mb-1.5">{prefix} Terms</p>
                                <p className="font-bold text-[10px] leading-relaxed italic text-black">
                                    Payment is due by the date stated on this invoice. Please quote the invoice number when making payment.
                                </p>
                            </div>
                            <div className="text-[10px] font-medium text-black italic max-w-[320px] uppercase">
                                * All items remain property of {bizName} until the total balance is cleared.
                            </div>
                            {/* Staff Accountability Signature */}
                            <div className="pt-2">
                                <p className="text-[9px] font-black uppercase text-primary tracking-tight">
                                  Served by: {docSnapshot.createdBy?.name || 'System Operator'}
                                </p>
                            </div>
                        </div>
                        
                        <div className="w-[350px] space-y-0">
                            <div className="flex justify-between items-center p-3 bg-slate-50/50 border-b border-white">
                                <span className="font-bold text-black opacity-50 uppercase text-[10px]">{prefix} Subtotal</span>
                                <span className="font-black text-[12px] text-black">{formatCurrency(subtotal)}</span>
                            </div>
                            {vat > 0 && (
                                <div className="flex justify-between items-center p-3 bg-slate-50/50 border-b border-white">
                                    <span className="font-bold text-black opacity-50 uppercase text-[10px]">Tax Amount (16% VAT)</span>
                                    <span className="font-black text-[12px] text-black">{formatCurrency(vat)}</span>
                                </div>
                            )}
                            {previousBalance > 0 && (
                                <div className="flex justify-between items-center p-3 bg-orange-50/30 border-b border-white">
                                    <span className="font-bold text-orange-800/60 uppercase text-[10px]">Brought Forward</span>
                                    <span className="font-black text-orange-800 text-[12px]">{formatCurrency(previousBalance)}</span>
                                </div>
                            )}
                            <div className="flex justify-between items-center p-5 bg-blue-900 text-white shadow-xl mt-1 rounded-sm">
                                <span className="text-[13px] font-black uppercase tracking-tighter">Net Amount Due</span>
                                <span className="font-black tracking-tight text-[22px]">KES {formatCurrency(totalAmountDue)}</span>
                            </div>
                        </div>
                    </div>
                </div>
             )}
             {pageIdx === pages.length - 1 && (
                <div className="text-center space-y-1.5 pb-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-black">THIS DOCUMENT IS ELECTRONICALLY GENERATED AND DOES NOT REQUIRE A SIGNATURE</p>
                    <p className="text-[12px] font-black uppercase tracking-widest" style={{ color: primaryBlue }}>{bizName}</p>
                </div>
             )}
             <div className="flex justify-between items-center border-t pt-3">
                <div className="text-[10px] font-black uppercase tracking-normal text-black">GENERATED: {format(new Date(), 'dd/MM/yy HH:mm')}</div>
                <div className="font-black text-[10px] text-black uppercase tracking-widest">PAGE {pageIdx + 1} OF {pages.length}</div>
             </div>
          </footer>
        </div>
      ))}
    </div>
  );
}

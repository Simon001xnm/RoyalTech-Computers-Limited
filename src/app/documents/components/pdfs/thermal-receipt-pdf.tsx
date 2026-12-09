'use client';

import type { Document as AppDocument } from "@/types";
import { format } from "date-fns";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useSaaS } from "@/components/saas/saas-provider";

/**
 * @fileOverview Professional Thermal Receipt (80mm) - High Density Bold
 */
export function ThermalReceiptPdf({ document: docSnapshot }: { document: AppDocument }) {
  const { tenant } = useSaaS();
  const firestore = useFirestore();
  
  const companyRef = useMemoFirebase(() => 
    tenant?.id ? doc(firestore, 'companies', tenant.id) : null,
    [firestore, tenant?.id]
  );
  const { data: liveCompany } = useDoc(companyRef);

  if (!docSnapshot?.data) return <div className="p-4 text-center text-xs font-mono font-black">ERROR: DATA_NODE_MISSING</div>;

  const data = docSnapshot.data;
  const workspace = data.workspace || liveCompany;
  const items = data.items || [];
  const customer = data.customer || { name: data.customerName || 'VALUED CLIENT' };
  
  // CALCULATIONS
  const subtotal = Number(data.subtotal || data.amount || 0);
  const vat = Number(data.vatAmount || data.vat || 0);
  const todayTotal = Number(data.total || (subtotal + vat));
  
  const amountPaidToday = data.amountPaid !== undefined ? Number(data.amountPaid) : todayTotal;
  const balanceToday = Math.max(0, todayTotal - amountPaidToday);
  const previousBalance = Number(data.previousBalance || 0);
  const totalAccountBalance = balanceToday + previousBalance;

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat("en-KE", { style: "decimal", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val);

  const bizName = workspace?.name || liveCompany?.name || 'MATESH TECHNOLOGIES LIMITED';
  const prefix = workspace?.receiptPrefix || 'RCT';

  return (
    <div className="flex flex-col items-center bg-white p-0 overflow-visible">
      {/* Container forced to FONT-BLACK for print visibility */}
      <div className="w-[80mm] p-6 bg-white text-black font-mono text-[11px] leading-tight flex flex-col items-center min-h-fit font-black uppercase">
        
        {/* BRANDED HEADER */}
        <div className="text-center space-y-2 mb-3 w-full">
          <h1 className="text-[24px] font-black uppercase leading-none tracking-tighter pb-1">
            {bizName}
          </h1>
          <p className="text-[12px] font-black">*** OFFICIAL {prefix.toUpperCase()} ***</p>
          <div className="text-[10px] space-y-1 pb-2">
              {workspace?.address && <p>{workspace.address}</p>}
              {workspace?.phone && <p>Tel: {workspace.phone}</p>}
              {workspace?.taxPin && <p className="font-black pt-1">KRA PIN: {workspace.taxPin}</p>}
          </div>
        </div>

        <div className="w-full border-t border-black border-dashed my-2" />

        {/* METADATA */}
        <div className="w-full space-y-2.5 mb-5 text-[10px]">
          <div className="flex justify-between py-0.5">
            <span className="font-black">{prefix} NO:</span>
            <span className="font-black">#{docSnapshot.title?.split('#').pop() || '001'}</span>
          </div>
          <div className="flex justify-between py-0.5">
            <span className="font-black">DATE:</span>
            <span className="font-black">{format(new Date(docSnapshot.generatedDate), "dd/MM/yy HH:mm")}</span>
          </div>
          <div className="flex justify-between py-0.5">
            <span className="font-black">CUSTOMER:</span>
            <span className="font-black uppercase">{customer.name}</span>
          </div>
        </div>

        <div className="w-full border-t border-black my-1" />

        {/* ITEMS HEADER */}
        <div className="w-full flex justify-between py-1.5 text-[9px] font-black uppercase">
          <span className="w-1/2">Item</span>
          <span className="w-1/4 text-center">Qty</span>
          <span className="w-1/4 text-right">Price</span>
        </div>
        <div className="w-full border-t border-black border-dotted mb-1.5" />

        {/* ITEMS LIST */}
        <div className="w-full space-y-4 mb-8">
          {items.map((item: any, i: number) => {
            const unitPrice = item.sellingPrice || item.price || item.unitPrice || 0;
            const quantity = item.quantity || 1;
            const lineTotal = unitPrice * quantity;
            return (
              <div key={i} className="flex justify-between items-start border-b border-gray-100 border-dotted pb-2 last:border-0">
                <div className="w-1/2 flex flex-col">
                  <span className="uppercase font-black text-[10px]">{item.name || item.description}</span>
                  {item.serialNumber && <span className="text-[8px] font-black">S/N: {item.serialNumber}</span>}
                </div>
                <span className="w-1/4 text-center font-black">{quantity}</span>
                <span className="w-1/4 text-right font-black">{formatCurrency(lineTotal)}</span>
              </div>
            );
          })}
        </div>

        {/* TOTALS */}
        <div className="w-full space-y-2.5 mb-5 border-t border-black pt-3">
          <div className="flex justify-between py-0.5">
            <span className="uppercase font-black">SUBTOTAL:</span>
            <span className="font-black text-[12px]">{formatCurrency(subtotal)}</span>
          </div>
          {vat > 0 && (
            <div className="flex justify-between py-0.5">
              <span className="uppercase font-black">VAT (16%):</span>
              <span className="font-black text-[12px]">{formatCurrency(vat)}</span>
            </div>
          )}
          <div className="flex justify-between py-1 border-t border-black border-dotted mt-1 pt-1">
            <span className="uppercase font-black">TOTAL TODAY:</span>
            <span className="font-black text-[12px]">{formatCurrency(todayTotal)}</span>
          </div>
          <div className="flex justify-between py-1 border-t border-black border-dotted pt-1.5">
            <span className="uppercase font-black">PAID TODAY:</span>
            <span className="font-black text-[13px]">{formatCurrency(amountPaidToday)}</span>
          </div>
        </div>

        {/* PAYMENT DETAILS SECTION */}
        <div className="w-full p-2 border border-black rounded-sm space-y-1 mb-5">
            <p className="text-[8px] font-black uppercase text-center">Payment Remittance</p>
            {workspace?.bankName && (
                <p className="text-[9px] font-black uppercase text-center">{workspace.bankName}: {workspace.bankAccNo}</p>
            )}
            {workspace?.paybillNumber && (
                <p className="text-[9px] font-black uppercase text-center">MPESA: {workspace.paybillNumber} ACC: {workspace.paybillAccount || 'VAL'}</p>
            )}
            {workspace?.tillNumber && (
                <p className="text-[9px] font-black uppercase text-center">MPESA TILL: {workspace.tillNumber}</p>
            )}
        </div>

        {/* ACCOUNTABILITY SECTION */}
        <div className="w-full py-2 mb-4 border-t border-black border-dashed">
            <p className="text-[8px] font-black text-center uppercase tracking-tight">
              SERVED BY: {docSnapshot.createdBy?.name || 'SYSTEM OPERATOR'}
            </p>
        </div>

        {/* STATEMENT SECTION */}
        {(previousBalance > 0 || balanceToday > 0) && (
            <div className="w-full p-3 border border-black rounded-sm space-y-2 mb-8">
            <p className="text-[9px] font-black uppercase text-center">Account Statement Summary</p>
            {previousBalance > 0 && (
                <div className="flex justify-between text-[10px]">
                    <span>Brought Forward:</span>
                    <span className="font-black">{formatCurrency(previousBalance)}</span>
                </div>
            )}
            {balanceToday > 0 && (
                <div className="flex justify-between text-[10px] font-black">
                <span>Unpaid Today:</span>
                <span>{formatCurrency(balanceToday)}</span>
                </div>
            )}
            <div className="flex justify-between text-[12px] font-black border-t border-black pt-2">
                <span>NET TOTAL DUE:</span>
                <span>KES {formatCurrency(totalAccountBalance)}</span>
            </div>
            </div>
        )}

        {/* FOOTER */}
        <div className="text-center space-y-3 mb-3 w-full pt-2">
          <p className="text-[9px] font-black uppercase leading-tight">
            THIS DOCUMENT IS ELECTRONICALLY GENERATED AND DOES NOT REQUIRE A SIGNATURE
          </p>
          <p className="text-[11px] font-black uppercase">{bizName}</p>
          <div className="text-[9px] space-y-1.5 font-black">
            <p>Phone: {workspace?.phone || 'N/A'} • Email: {workspace?.email || 'N/A'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import type { Document as AppDocument, DocumentType } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { 
    Download, 
    FileText, 
    ListChecks, 
    Receipt, 
    FileWarning, 
    Truck, 
    FilePlus2, 
    ShoppingCart, 
    MessageCircle, 
    Trash2, 
    RefreshCw, 
    DollarSign,
    Edit3,
    User
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { ColumnDef } from "@tanstack/react-table";


export interface DocumentColumnActions {
  onView: (doc: AppDocument) => void;
  onEdit: (doc: AppDocument) => void;
  onDownload: (doc: AppDocument) => void;
  onDelete?: (doc: AppDocument) => void;
  onWhatsApp?: (doc: AppDocument) => void;
  onGenerateDelivery?: (doc: AppDocument) => void;
  onConvertToInvoice?: (doc: AppDocument) => void;
  onMarkPaid?: (doc: AppDocument) => void;
}

const documentIcons: Record<DocumentType, React.ElementType> = {
    Invoice: Receipt,
    Receipt: ListChecks,
    Proforma: FileText,
    RepairNote: FileWarning,
    DeliveryNote: Truck,
    Quotation: FilePlus2,
    LPO: ShoppingCart,
    PurchaseOrder: ShoppingCart,
    CreditNote: FileText,
    DebitNote: FileText,
    CustomerStatement: FileText,
};

export const getDocumentColumns = (actions: DocumentColumnActions): ColumnDef<AppDocument>[] => [
    {
        accessorKey: "type",
        header: "Type",
        cell: ({ row }) => {
            const doc = row.original;
            const Icon = documentIcons[doc.type] || FileText;
            return (
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Badge variant="secondary" className="flex items-center justify-center w-10 h-10 p-0 relative">
                                <Icon className="h-5 w-5" />
                                {doc.data?.isEdited && (
                                    <Badge className="absolute -top-1 -right-1 h-3 px-1 text-[6px] bg-red-600 border-none font-black animate-pulse">ED</Badge>
                                )}
                            </Badge>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{doc.type.replace(/([A-Z])/g, ' $1').trim()}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            );
        },
        enableSorting: false,
    },
    {
        accessorKey: "title",
        header: "Document Identity",
        cell: ({ row }) => (
            <div className="flex flex-col">
                <span className="font-bold text-sm uppercase">{row.original.title}</span>
                <div className="flex items-center gap-1 opacity-40 mt-1">
                    <User className="h-2.5 w-2.5" />
                    <span className="text-[8px] font-black uppercase tracking-widest">
                        By: {row.original.createdBy?.name || 'System'}
                    </span>
                </div>
            </div>
        ),
    },
    {
        accessorKey: "relatedTo",
        header: "Related To",
         cell: ({ row }) => <span className="text-sm text-muted-foreground max-w-xs truncate font-medium uppercase" title={row.original.relatedTo}>{row.original.relatedTo}</span>,
    },
    {
        accessorKey: "generatedDate",
        header: "Generated Date",
        cell: ({ row }) => format(new Date(row.original.generatedDate), "MMM d, yyyy HH:mm"),
    },
    {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => {
            const doc = row.original;
            const canGenerateDelivery = ['Invoice', 'Receipt'].includes(doc.type);
            const canConvertToInvoice = doc.type === 'Quotation';
            const canMarkPaid = doc.type === 'Invoice';
            const isEditable = ['Invoice', 'Receipt', 'Quotation', 'Proforma'].includes(doc.type);

            return (
                <div className="text-right flex items-center justify-end gap-2">
                    <TooltipProvider>
                        {isEditable && (
                             <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="outline" size="icon" className="h-8 w-8 text-amber-600 border-amber-200 hover:bg-amber-50" onClick={() => actions.onEdit(doc)}>
                                        <Edit3 className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>Edit Document Data</TooltipContent>
                            </Tooltip>
                        )}
                        {canConvertToInvoice && actions.onConvertToInvoice && (
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="outline" size="icon" className="h-8 w-8 text-blue-600 border-blue-200 hover:bg-blue-50" onClick={() => actions.onConvertToInvoice?.(doc)}>
                                        <RefreshCw className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>Convert to Invoice</TooltipContent>
                            </Tooltip>
                        )}
                        {canMarkPaid && actions.onMarkPaid && (
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="outline" size="icon" className="h-8 w-8 text-green-600 border-green-200 hover:bg-green-50" onClick={() => actions.onMarkPaid?.(doc)}>
                                        <DollarSign className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>Log Payment</TooltipContent>
                            </Tooltip>
                        )}
                        {canGenerateDelivery && actions.onGenerateDelivery && (
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="outline" size="icon" className="h-8 w-8 text-orange-600 border-orange-200 hover:bg-orange-50" onClick={() => actions.onGenerateDelivery?.(doc)}>
                                        <Truck className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>Generate Delivery Note</TooltipContent>
                            </Tooltip>
                        )}
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="outline" size="icon" className="h-8 w-8 text-green-600 border-green-200 hover:bg-green-50" onClick={() => actions.onWhatsApp?.(doc)}>
                                    <MessageCircle className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Share to WhatsApp</TooltipContent>
                        </Tooltip>
                         <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => actions.onDownload(doc)}>
                                    <Download className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Download PDF</TooltipContent>
                        </Tooltip>
                        {actions.onDelete && (
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="outline" size="icon" className="h-8 w-8 text-destructive border-destructive/20 hover:bg-destructive/10" onClick={() => actions.onDelete?.(doc)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>Delete Permanently</TooltipContent>
                            </Tooltip>
                        )}
                    </TooltipProvider>
                    <Button variant="outline" size="sm" onClick={() => actions.onView(doc)} className="font-bold h-8">View</Button>
                </div>
            );
        },
    },
];

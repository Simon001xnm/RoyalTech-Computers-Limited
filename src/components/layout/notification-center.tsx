
'use client';

import { useState, useMemo } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, updateDoc, doc, writeBatch, arrayUnion, deleteDoc } from 'firebase/firestore';
import { 
    Bell, 
    BellRing, 
    Info, 
    TriangleAlert, 
    ShieldCheck, 
    MailOpen, 
    Trash2,
    Send,
    Loader2,
    CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useSaaS } from '@/components/saas/saas-provider';
import { Input } from '@/components/ui/input';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview Synchronized Notification Center
 * Handles real-time alerts, unread counts, and automated inventory/debt notifications.
 */
export function NotificationCenter() {
  const { user } = useUser();
  const { tenant } = useSaaS();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);

  const notificationsQuery = useMemoFirebase(() => {
    if (!user || !tenant?.id) return null;
    return query(
      collection(firestore, 'notifications'),
      where('tenantId', '==', tenant.id)
    );
  }, [firestore, user?.uid, tenant?.id]);

  const { data: rawNotifications, isLoading } = useCollection(notificationsQuery);

  const notifications = useMemo(() => {
    if (!rawNotifications || !user) return [];
    
    return rawNotifications
        .filter(n => {
            if (!n.targetUserId || n.targetUserId === 'all') return true;
            return n.targetUserId === user.uid;
        })
        .sort((a, b) => {
            const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return dateB - dateA;
        });
  }, [rawNotifications, user]);

  const unreadCount = notifications.filter(n => !n.read).length || 0;

  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
        const docRef = doc(firestore, 'notifications', id);
        await updateDoc(docRef, { 
            read: true, 
            updatedAt: new Date().toISOString() 
        });
    } catch (e) {}
  };

  const handleNotificationClick = async (notif: any) => {
    if (!notif.read) {
        await handleMarkAsRead(notif.id);
    }

    if (notif.metadata?.type === 'aging_debt' && notif.metadata?.customerId) {
        setIsOpen(false);
        router.push(`/receivables?customerId=${notif.metadata.customerId}`);
    } else if (notif.metadata?.type === 'low_stock' && notif.metadata?.itemId) {
        setIsOpen(false);
        router.push(`/stock?productId=${notif.metadata.itemId}`);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      try {
          await deleteDoc(doc(firestore, 'notifications', id));
          toast({ title: "Notification Removed" });
      } catch (e) {}
  };

  const handleSendReply = async (id: string) => {
    if (!replyText.trim() || isSendingReply) return;
    setIsSendingReply(true);

    try {
        const docRef = doc(firestore, 'notifications', id);
        await updateDoc(docRef, {
            priority: 'alert', 
            replies: arrayUnion({
                userId: user?.uid,
                userName: user?.displayName || user?.email,
                message: replyText,
                timestamp: new Date().toISOString()
            }),
            updatedAt: new Date().toISOString()
        });
        toast({ title: "Reply Sent to Support" });
        setReplyText('');
        setReplyingTo(null);
    } catch (e) {
        toast({ variant: 'destructive', title: "Failed to send reply" });
    } finally {
        setIsSendingReply(false);
    }
  };

  const handleClearAll = async () => {
    if (!notifications || notifications.length === 0) return;
    
    const batch = writeBatch(firestore);
    notifications.forEach(n => {
      batch.delete(doc(firestore, 'notifications', n.id));
    });
    
    try {
      await batch.commit();
      toast({ title: "Inbox Cleared" });
    } catch (e) {
      toast({ variant: 'destructive', title: 'Clear Failed' });
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
        case 'alert': return <TriangleAlert className="h-4 w-4 text-red-600" />;
        case 'important': return <ShieldCheck className="h-4 w-4 text-primary" />;
        default: return <Info className="h-4 w-4 text-blue-600" />;
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative group">
          {unreadCount > 0 ? (
            <>
              <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
              <BellRing className="h-5 w-5 text-primary relative z-10" />
              <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px] border-2 border-background bg-primary text-primary-foreground shadow-sm font-black">
                {unreadCount}
              </Badge>
            </>
          ) : (
            <Bell className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[95vw] sm:max-w-md p-0 flex flex-col border-l shadow-2xl">
        <SheetHeader className="p-6 border-b bg-muted/10">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-xl font-black uppercase tracking-tighter flex items-center gap-2">
                <Bell className="h-5 w-5 text-primary" />
                Shop Alerts
            </SheetTitle>
            {notifications.length > 0 && (
                <Button variant="ghost" size="icon" onClick={handleClearAll} className="h-8 w-8 text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                </Button>
            )}
          </div>
          <SheetDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Automated intelligence & staff updates
          </SheetDescription>
        </SheetHeader>
        
        <ScrollArea className="flex-grow">
          {isLoading ? (
             <div className="p-12 text-center text-muted-foreground animate-pulse font-black uppercase text-[10px] tracking-widest">Syncing Inbox...</div>
          ) : notifications.length > 0 ? (
            <div className="divide-y divide-muted/40">
                {notifications.map(notif => (
                    <div 
                        key={notif.id} 
                        onClick={() => handleNotificationClick(notif)}
                        className={cn(
                            "p-5 transition-all group border-l-4 cursor-pointer hover:bg-muted/5",
                            notif.read ? "bg-white border-l-transparent" : "bg-primary/5 border-l-primary"
                        )}
                    >
                        <div className="flex items-start gap-4">
                            <div className="mt-1 shrink-0">
                                {getPriorityIcon(notif.priority)}
                            </div>
                            <div className="space-y-1 flex-grow overflow-hidden">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <p className={cn("text-sm font-bold truncate", !notif.read && "text-primary uppercase")}>
                                            {notif.subject}
                                        </p>
                                    </div>
                                    <span className="text-[10px] font-medium text-muted-foreground shrink-0">
                                        {notif.createdAt ? format(parseISO(notif.createdAt), 'MMM d') : 'Just now'}
                                    </span>
                                </div>
                                <p className="text-xs text-muted-foreground leading-relaxed pt-1">
                                    {notif.message}
                                </p>
                                
                                {notif.replies && notif.replies.map((reply: any, idx: number) => (
                                    <div key={idx} className="mt-3 p-3 bg-white border rounded-xl shadow-sm">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-[9px] font-black uppercase text-primary">{reply.userName}</span>
                                            <span className="text-[8px] opacity-40">{format(parseISO(reply.timestamp), 'HH:mm')}</span>
                                        </div>
                                        <p className="text-[11px] font-medium leading-tight">{reply.message}</p>
                                    </div>
                                ))}

                                <div className="pt-4 flex flex-col gap-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex gap-2">
                                            {!notif.read ? (
                                                <Button 
                                                    variant="outline" 
                                                    size="sm" 
                                                    className="h-6 px-3 text-[8px] font-black uppercase tracking-widest border-2"
                                                    onClick={(e) => handleMarkAsRead(notif.id, e)}
                                                >
                                                    <CheckCircle2 className="h-3 w-3 mr-1" /> Mark Read
                                                </Button>
                                            ) : (
                                                <Badge variant="outline" className="text-[8px] font-black uppercase py-0 px-2 h-5 border-none opacity-40">Reviewed</Badge>
                                            )}
                                        </div>
                                        
                                        <div className="flex gap-1">
                                            {replyingTo !== notif.id && !notif.subject.includes('Low Stock') && !notif.subject.includes('Debt') && (
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    className="h-7 text-[8px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setReplyingTo(notif.id);
                                                    }}
                                                >
                                                    Reply
                                                </Button>
                                            )}
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-7 w-7 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={(e) => handleDelete(notif.id, e)}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </div>

                                    {replyingTo === notif.id && (
                                        <div className="flex w-full gap-2 animate-in slide-in-from-bottom-2 duration-300" onClick={(e) => e.stopPropagation()}>
                                            <Input 
                                                autoFocus 
                                                placeholder="Type your reply..." 
                                                value={replyText} 
                                                onChange={e => setReplyText(e.target.value)}
                                                className="h-9 text-xs flex-1 bg-white border-2 border-primary/20"
                                            />
                                            <Button size="icon" className="h-9 w-9 shadow-lg" onClick={() => handleSendReply(notif.id)} disabled={isSendingReply || !replyText.trim()}>
                                                {isSendingReply ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setReplyingTo(null)}>
                                                <Info className="h-4 w-4 rotate-45 opacity-40" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-32 text-center px-8">
                <div className="bg-muted p-6 rounded-full mb-4">
                    <MailOpen className="h-10 w-10 text-muted-foreground opacity-20" />
                </div>
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Inbox Empty</p>
                <p className="text-xs text-muted-foreground mt-2 max-w-[200px] mx-auto">
                    No active system alerts or staff messages.
                </p>
            </div>
          )}
        </ScrollArea>
        
        <div className="p-4 border-t bg-muted/30 text-center">
            <p className="text-[9px] font-black uppercase text-muted-foreground tracking-tighter opacity-50">
                active secure bridge & bull; shop node {tenant?.id?.slice(0,8)}
            </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}

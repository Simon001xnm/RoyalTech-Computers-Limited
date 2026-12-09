'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, orderBy, deleteDoc, doc, addDoc } from 'firebase/firestore';
import { 
    HardDrive, 
    Upload, 
    Search, 
    FileText, 
    FileImage, 
    FileSpreadsheet, 
    FileArchive,
    MoreHorizontal,
    Download,
    Trash2,
    Eye,
    Plus,
    Loader2,
    CheckCircle2,
    Info,
    File as FileIcon,
    ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { format, parseISO } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface PlatformFile {
    id: string;
    name: string;
    type: string;
    size: number;
    url?: string;
    content?: string; // Base64
    category: 'image' | 'document' | 'spreadsheet' | 'other';
    createdAt: string;
    createdBy: { uid: string; name: string };
}

export function DriveClient() {
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    
    const [search, setSearch] = useState("");
    const [activeTab, setActiveTab] = useState("all");
    const [isUploadOpen, setIsAddOpen] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const driveQuery = useMemoFirebase(() => query(collection(firestore, 'platform_drive'), orderBy('createdAt', 'desc')), [firestore]);
    const { data: rawFiles, isLoading } = useCollection<PlatformFile>(driveQuery);

    const files = useMemo(() => {
        if (!rawFiles) return [];
        let results = [...rawFiles];
        
        if (activeTab !== 'all') {
            results = results.filter(f => f.category === activeTab);
        }

        if (search) {
            results = results.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));
        }

        return results;
    }, [rawFiles, search, activeTab]);

    const stats = useMemo(() => {
        if (!rawFiles) return { total: 0, size: 0, images: 0, docs: 0 };
        const totalSize = rawFiles.reduce((acc, f) => acc + (f.size || 0), 0);
        return {
            total: rawFiles.length,
            size: (totalSize / (1024 * 1024)).toFixed(2),
            images: rawFiles.filter(f => f.category === 'image').length,
            docs: rawFiles.filter(f => f.category === 'document' || f.category === 'spreadsheet').length
        };
    }, [rawFiles]);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        // Size check: limit to 2MB for prototype base64 storage
        if (file.size > 2 * 1024 * 1024) {
            toast({ variant: 'destructive', title: "File Too Large", description: "Max file size for drive is 2MB." });
            return;
        }

        setIsUploading(true);
        setUploadProgress(10);

        try {
            const reader = new FileReader();
            reader.onload = async () => {
                setUploadProgress(50);
                const base64 = reader.result as string;
                
                let category: any = 'other';
                if (file.type.startsWith('image/')) category = 'image';
                else if (file.type.includes('pdf') || file.type.includes('word')) category = 'document';
                else if (file.type.includes('excel') || file.type.includes('sheet') || file.type.includes('csv')) category = 'spreadsheet';

                await addDoc(collection(firestore, 'platform_drive'), {
                    name: file.name,
                    type: file.type,
                    size: file.size,
                    content: base64,
                    category,
                    createdAt: new Date().toISOString(),
                    createdBy: { uid: user.uid, name: user.displayName || user.email }
                });

                await addDoc(collection(firestore, 'platform_logs'), {
                    timestamp: new Date().toISOString(),
                    level: 'info',
                    module: 'Drive',
                    event: `FILE UPLOADED: ${file.name}`,
                    userId: user.uid
                });

                setUploadProgress(100);
                toast({ title: "Upload Complete", description: `${file.name} is now stored in the Master Drive.` });
                setIsAddOpen(false);
                setIsUploading(false);
                setUploadProgress(0);
            };
            reader.readAsDataURL(file);
        } catch (e) {
            toast({ variant: 'destructive', title: "Upload Failed" });
            setIsUploading(false);
        }
    };

    const handleDeleteFile = async (id: string, name: string) => {
        try {
            await deleteDoc(doc(firestore, 'platform_drive', id));
            toast({ title: "File Purged" });
        } catch (e) {
            toast({ variant: 'destructive', title: "Delete Failed" });
        }
    };

    const getFileIcon = (type: string) => {
        if (type.startsWith('image/')) return <FileImage className="h-5 w-5 text-blue-400" />;
        if (type.includes('sheet') || type.includes('excel') || type.includes('csv')) return <FileSpreadsheet className="h-5 w-5 text-green-400" />;
        if (type.includes('pdf') || type.includes('word')) return <FileText className="h-5 w-5 text-red-400" />;
        if (type.includes('zip') || type.includes('rar')) return <FileArchive className="h-5 w-5 text-orange-400" />;
        return <FileIcon className="h-5 w-5 text-gray-400" />;
    };

    const handleDownload = (file: PlatformFile) => {
        if (!file.content) return;
        const link = document.createElement('a');
        link.href = file.content;
        link.download = file.name;
        link.click();
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white p-6 md:p-10 space-y-10 selection:bg-primary selection:text-white">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary rounded-2xl shadow-[0_0_30px_rgba(var(--primary),0.3)]">
                        <HardDrive className="h-8 w-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black uppercase tracking-tighter leading-none">Master Drive</h1>
                        <p className="text-[10px] font-bold text-primary uppercase tracking-[0.3em] mt-1 flex items-center gap-1.5">
                            <Info className="h-2.5 w-2.5" /> Platform Asset Storage
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="bg-white/5 px-6 py-3 rounded-2xl border border-white/10 text-center">
                        <p className="text-[8px] font-black uppercase text-white/20 mb-0.5">Total Payload</p>
                        <p className="text-xl font-black">{stats.size} MB</p>
                    </div>
                    <Button onClick={() => setIsAddOpen(true)} className="h-12 px-8 font-black uppercase tracking-widest shadow-2xl rounded-2xl bg-white text-black hover:bg-white/90">
                        <Upload className="mr-2 h-5 w-5" /> Upload Asset
                    </Button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="bg-[#141414] border-white/5 p-6 flex items-center gap-4">
                    <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500"><FileImage className="h-6 w-6" /></div>
                    <div><p className="text-2xl font-black">{stats.images}</p><p className="text-[9px] font-black uppercase text-white/20">Images</p></div>
                </Card>
                <Card className="bg-[#141414] border-white/5 p-6 flex items-center gap-4">
                    <div className="p-3 bg-red-500/10 rounded-xl text-red-500"><FileText className="h-6 w-6" /></div>
                    <div><p className="text-2xl font-black">{stats.docs}</p><p className="text-[9px] font-black uppercase text-white/20">Documents</p></div>
                </Card>
                <Card className="bg-[#141414] border-white/5 p-6 flex items-center gap-4">
                    <div className="p-3 bg-green-500/10 rounded-xl text-green-500"><FileSpreadsheet className="h-6 w-6" /></div>
                    <div><p className="text-2xl font-black">{rawFiles?.filter(f => f.category === 'spreadsheet').length || 0}</p><p className="text-[9px] font-black uppercase text-white/20">Excel / CSV</p></div>
                </Card>
                <Card className="bg-[#141414] border-white/5 p-6 flex items-center gap-4 border-l-4 border-primary">
                    <div className="p-3 bg-primary/10 rounded-xl text-primary"><HardDrive className="h-6 w-6" /></div>
                    <div><p className="text-2xl font-black">{stats.total}</p><p className="text-[9px] font-black uppercase text-white/20">Total Objects</p></div>
                </Card>
            </div>

            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="bg-white/5 p-1 rounded-2xl border border-white/10 h-12 w-fit">
                        <TabsList className="bg-transparent h-full p-0">
                            <TabsTrigger value="all" className="px-6 font-black uppercase text-[9px] tracking-widest rounded-xl data-[state=active]:bg-white data-[state=active]:text-black">All</TabsTrigger>
                            <TabsTrigger value="image" className="px-6 font-black uppercase text-[9px] tracking-widest rounded-xl data-[state=active]:bg-white data-[state=active]:text-black">Branding</TabsTrigger>
                            <TabsTrigger value="document" className="px-6 font-black uppercase text-[9px] tracking-widest rounded-xl data-[state=active]:bg-white data-[state=active]:text-black">Docs</TabsTrigger>
                            <TabsTrigger value="spreadsheet" className="px-6 font-black uppercase text-[9px] tracking-widest rounded-xl data-[state=active]:bg-white data-[state=active]:text-black">Data</TabsTrigger>
                        </TabsList>
                    </Tabs>
                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20" />
                        <Input 
                            placeholder="Find an asset..." 
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="h-12 pl-10 bg-white/5 border-white/10 rounded-2xl text-white placeholder:text-white/20"
                        />
                    </div>
                </div>

                <Card className="bg-[#141414] border-white/5 shadow-2xl overflow-hidden rounded-[2rem]">
                    <CardContent className="p-0">
                        <ScrollArea className="h-[600px]">
                            {isLoading ? (
                                <div className="p-40 text-center flex flex-col items-center gap-4">
                                    <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                                    <p className="text-[10px] font-black uppercase text-white/20 tracking-[0.4em]">Querying File Matrix...</p>
                                </div>
                            ) : files.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-6">
                                    {files.map((file) => (
                                        <Card key={file.id} className="bg-white/5 border-white/5 group hover:ring-2 hover:ring-primary/50 transition-all overflow-hidden cursor-default relative">
                                            <div className="aspect-square bg-black/40 flex items-center justify-center relative overflow-hidden">
                                                {file.category === 'image' && file.content ? (
                                                    <img src={file.content} alt={file.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                                                ) : (
                                                    <div className="opacity-20 group-hover:opacity-100 transition-opacity">
                                                        {getFileIcon(file.type)}
                                                    </div>
                                                )}
                                                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="secondary" size="icon" className="h-8 w-8 rounded-xl bg-black/60 backdrop-blur-md border-none"><MoreHorizontal className="h-4 w-4" /></Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end" className="bg-[#1a1a1a] border-white/10 text-white">
                                                            <DropdownMenuItem onClick={() => handleDownload(file)} className="text-xs font-bold py-2"><Download className="h-3.5 w-3.5 mr-2" /> Download</DropdownMenuItem>
                                                            <DropdownMenuSeparator className="bg-white/5" />
                                                            <DropdownMenuItem onClick={() => handleDeleteFile(file.id, file.name)} className="text-xs font-bold py-2 text-destructive focus:bg-destructive/10 focus:text-destructive"><Trash2 className="h-3.5 w-3.5 mr-2" /> Delete Forever</DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                            </div>
                                            <div className="p-4 space-y-1">
                                                <p className="text-xs font-black uppercase truncate text-white/80" title={file.name}>{file.name}</p>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[8px] font-bold text-white/20 uppercase">{(file.size / 1024).toFixed(1)} KB</span>
                                                    <span className="text-[8px] font-bold text-white/20 uppercase">{format(parseISO(file.createdAt), 'dd MMM yy')}</span>
                                                </div>
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-40 text-center opacity-10 font-black uppercase text-[10px] tracking-[0.4em]">Drive Empty</div>
                            )}
                        </ScrollArea>
                    </CardContent>
                </Card>
            </div>

            <Dialog open={isUploadOpen} onOpenChange={setIsAddOpen}>
                <DialogContent className="bg-[#141414] border-white/10 text-white shadow-[0_0_100px_rgba(var(--primary),0.3)] sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black uppercase">Ingest Asset</DialogTitle>
                        <DialogDescription className="text-white/40 font-medium">Select a file to upload to the platform cloud storage.</DialogDescription>
                    </DialogHeader>
                    
                    <div className="py-10 space-y-6">
                        {!isUploading ? (
                            <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-white/10 rounded-[2rem] bg-white/5 hover:bg-white/[0.08] transition-all cursor-pointer group">
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <div className="p-4 bg-primary/10 rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                                        <Plus className="h-8 w-8 text-primary" />
                                    </div>
                                    <p className="text-sm font-black uppercase text-white/80">Choose Source File</p>
                                    <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest mt-1">Images, PDF, Excel (Max 2MB)</p>
                                </div>
                                <input type="file" className="hidden" onChange={handleFileUpload} />
                            </label>
                        ) : (
                            <div className="space-y-6 text-center py-8">
                                <div className="relative h-20 w-20 mx-auto">
                                    <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
                                    <div className="absolute inset-0 border-4 border-t-primary rounded-full animate-spin" />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <Upload className="h-6 w-6 text-primary animate-bounce" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-sm font-black uppercase tracking-widest">Encrypting Flow...</p>
                                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                                        <div className="bg-primary h-full transition-all duration-500" style={{ width: `${uploadProgress}%` }} />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsAddOpen(false)} disabled={isUploading} className="w-full font-black uppercase text-[10px] tracking-widest text-white/20">Cancel Operation</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

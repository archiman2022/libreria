import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Chapter, Item, Measurement, UnitOfMeasure, ProjectSettings, PriceLibraryItem, IfcEntity, SafetyDetails, ChapterNote, ItemNote } from './types';

export interface CmeEditorProps {
  chapters: Chapter[];
  items: Item[];
  library: PriceLibraryItem[]; 
  libraryFileName: string | null;
  ifcEntities: IfcEntity[]; 
  settings: ProjectSettings;
  setChapters: (chapters: Chapter[] | ((prev: Chapter[]) => Chapter[])) => void;
  setItems: (items: Item[] | ((prev: Item[]) => Item[])) => void;
  onOpenPriceAnalysis: () => void;
  viewOptions: { showSafety: boolean; showManpower: boolean; showMarket?: boolean };
  setViewOptions: (options: { showSafety: boolean; showManpower: boolean; showMarket?: boolean }) => void;
  
  // External Handlers
  onEnrichDescription: (description: string) => Promise<string | null>;
  onFindLocalPrice: (description: string, city: string, region: string) => Promise<{ price: number, source: string } | null>;
  
  // Navigation Render Props
  renderPrintButton?: () => React.ReactNode;
  
  // Customization
  title?: string;
}

interface BimGroup {
  key: string;
  type: string;
  materialCode: string;
  materialName: string;
  swChapter: string;
  totalQuantity: number;
  elementIds: string[];
  count: number;
}

const formatCurrency = (num: number) => {
    if (num === undefined || num === null || isNaN(num)) return "0,00";
    return num.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatNumber = (num: number, decimals: number = 2) => {
    if (num === undefined || num === null || isNaN(num)) return "0,00";
    return num.toLocaleString('it-IT', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
};

const parseItalianNumber = (val: string): number => {
    if (!val) return 0;
    const clean = val.replace(/\./g, '').replace(',', '.');
    const res = parseFloat(clean);
    return isNaN(res) ? 0 : res;
};

// ICONE OUTLINE ESSENZIALI BIANCHE
const Icons = {
  AiMarket: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>,
  AiEnrich: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09-3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456-2.456z" /></svg>,
  Trash: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.245 2.245 0 0 1-2.245 2.245H8.084a2.245 2.245 0 0 1-2.245-2.245L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>,
  Search: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>,
  Pencil: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" /></svg>,
  Print: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231a1.125 1.125 0 0 1-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-14.326 0C3.768 7.441 3 8.375 3 9.456v6.294a2.25 2.25 0 0 0 2.25 2.25h1.091M8.25 2.25h7.5" /></svg>,
  Plus: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>,
  Note: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>,
  Filter: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" /></svg>,
  Bim: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" /></svg>,
  Measurements: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></svg>,
  Image: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" /></svg>,
};

const AutoResizeTextarea = ({ value, onChange, className }: { value: string, onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void, className?: string }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const adjustHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  };
  useEffect(() => { adjustHeight(); }, [value]);

  return (
    <textarea
      ref={textareaRef}
      rows={1}
      value={value}
      onChange={onChange}
      className={className}
      style={{ overflow: 'hidden', height: 'auto', display: 'block', width: '100%' }}
    />
  );
};

const NumericInput = ({ value, onCommit, className, align = 'right', disabled }: { value: number; onCommit: (val: number) => void; className?: string; align?: 'right' | 'center'; disabled?: boolean }) => {
  const [text, setText] = useState<string | null>(null);
  const display = text !== null ? text : formatNumber(value);

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (disabled) return;
    const raw = String(value).replace('.', ',');
    setText(raw);
    // Timeout per garantire la selezione dopo l'evento di focus nativo
    setTimeout(() => e.target.select(), 50);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Sostituisce punto con virgola per uniformare
    const val = e.target.value.replace('.', ',');
    // Permette solo numeri, virgola e meno (per editing libero)
    if (/^[0-9,-]*$/.test(val)) {
      setText(val);
    }
  };

  const handleBlur = () => {
    if (text !== null) {
      const v = parseItalianNumber(text || '0');
      setText(null);
      onCommit(v);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    }
  };

  return (
    <input
      type="text"
      inputMode="decimal"
      value={display}
      onFocus={handleFocus}
      onChange={handleChange}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      className={`${className || ''} ${align === 'right' ? 'text-right' : 'text-center'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      onClick={e => e.stopPropagation()}
    />
  );
};

const NoteImageUploader = ({ note, onUpdate }: { note: ItemNote, onUpdate: (updates: Partial<ItemNote>) => void }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      onUpdate({ imageUrl: e.target?.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  };

  const handleResize = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startWidth = containerRef.current?.getBoundingClientRect().width || 150;

    const onMouseMove = (moveEvent: MouseEvent) => {
        // Dragging LEFT increases width (because it's on the right)
        // startX (right) - currentX (left) = positive diff -> add to width
        const diff = startX - moveEvent.clientX; 
        const newWidth = Math.max(50, startWidth + diff);
        onUpdate({ imageWidth: newWidth });
    };
    
    const onMouseUp = () => {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
    };
    
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  return (
     <div 
       ref={containerRef}
       className="relative group shrink-0 transition-all flex flex-col"
       style={{ width: note.imageWidth || 150, maxWidth: '30%', minWidth: '50px' }}
       onDragOver={e => e.preventDefault()}
       onDrop={handleDrop}
     >
        {/* Resize Handle (Left side - full height strip) */}
        <div 
            className="absolute -left-1 top-0 bottom-0 w-3 cursor-ew-resize hover:bg-blue-500/50 z-10 opacity-0 hover:opacity-100 transition-opacity rounded-l"
            onMouseDown={handleResize}
            title="Trascina per ridimensionare"
        />

        {note.imageUrl ? (
            <div className="relative w-full aspect-square bg-black rounded border border-slate-700 overflow-hidden group-hover:border-slate-500 transition-colors">
                <img src={note.imageUrl} className="w-full h-full object-cover" alt="Dettaglio" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <button 
                        onClick={(e) => { e.stopPropagation(); onUpdate({ imageUrl: undefined }); }}
                        className="pointer-events-auto text-white hover:text-red-500 transition-colors p-2 bg-black/50 rounded-full backdrop-blur-sm"
                        title="Rimuovi immagine"
                    >
                        <Icons.Trash />
                    </button>
                </div>
                <div className="absolute top-1 right-1 p-[5px] bg-black/50 rounded-full backdrop-blur-sm pointer-events-none">
                    <Icons.Image />
                </div>
            </div>
        ) : (
            <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-full min-h-[60px] bg-transparent border-2 border-dashed border-slate-700 hover:border-blue-500 rounded flex flex-col items-center justify-center text-center p-2 cursor-pointer transition-colors"
                title="Clicca o trascina un'immagine"
            >
                <input type="file" ref={fileInputRef} className="hidden" accept="image/png, image/jpeg" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
                <span className="opacity-50 mb-1"><Icons.Image /></span>
                <span className="text-[8px] text-slate-500 font-black uppercase leading-tight">Carica PNG/JPG</span>
            </div>
        )}
     </div>
  );
};

export const CmeEditor: React.FC<CmeEditorProps> = ({
  chapters, items, library, libraryFileName, ifcEntities, settings, setChapters, setItems,
  onOpenPriceAnalysis, viewOptions, setViewOptions, onEnrichDescription, onFindLocalPrice, renderPrintButton,
  title = "COMPUTO METRICO ESTIMATIVO"
}) => {
  const [loadingAi, setLoadingAi] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<{chapterId: string, term: string} | null>(null);
  const [filterSuperChapter, setFilterSuperChapter] = useState<string>('all');
  const [filterChapter, setFilterChapter] = useState<string>('all');
  const [expandedMeasurements, setExpandedMeasurements] = useState<Record<string, boolean>>({});
  const [expandedChapterNotes, setExpandedChapterNotes] = useState<Record<string, boolean>>({});
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, itemId: string } | null>(null);
  const [bimSearchTerm, setBimSearchTerm] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  useEffect(() => {
    setExpandedMeasurements(prev => {
        const next = { ...prev };
        let changed = false;
        items.forEach(i => {
            if (i.measurements && i.measurements.length > 0 && next[i.id] === undefined) {
                next[i.id] = true;
                changed = true;
            }
        });
        return changed ? next : prev;
    });

    setExpandedChapterNotes(prev => {
        const next = { ...prev };
        let changed = false;
        chapters.forEach(c => {
            if (((c.notes && c.notes.trim().length > 0) || (c.notesList && c.notesList.length > 0)) && next[c.id] === undefined) {
                next[c.id] = true;
                changed = true;
            }
        });
        return changed ? next : prev;
    });
  }, [items, chapters]);

  const filteredLibrary = useMemo(() => {
    if (!searchTerm) return [];
    const term = searchTerm.term.toLowerCase();
    return library.filter(li => 
      li.code.toLowerCase().includes(term) || 
      li.description.toLowerCase().includes(term) ||
      li.category?.toLowerCase().includes(term) ||
      li.superCategory?.toLowerCase().includes(term) ||
      li.subChapter?.toLowerCase().includes(term)
    ).slice(0, 100);
  }, [library, searchTerm]);

  const superChaptersList = useMemo(() => {
    const list = new Set<string>();
    items.forEach(i => i.superCategory && list.add(i.superCategory));
    return Array.from(list).sort();
  }, [items]);

  const chaptersList = useMemo(() => {
    const list = new Set<string>();
    items.forEach(i => {
        if (filterSuperChapter === 'all' || i.superCategory === filterSuperChapter) {
            i.category && list.add(i.category);
        }
    });
    return Array.from(list).sort();
  }, [items, filterSuperChapter]);

  const getVisibleItems = (itemChapterId: string) => {
    return items.filter(i => {
        if (i.chapterId !== itemChapterId) return false;
        if (filterSuperChapter !== 'all' && i.superCategory !== filterSuperChapter) return false;
        if (filterChapter !== 'all' && i.category !== filterChapter) return false;
        return true;
    });
  };

  const calculateItemQuantity = (item: Item): number => {
    if (item.measurements && item.measurements.length > 0) {
      return item.measurements.reduce((sum, m) => {
        const rowVal = (m.parts || 1) * (m.length || 1) * (m.width || 1) * (m.height || 1);
        return sum + rowVal;
      }, 0);
    }
    return item.quantity;
  };

  const getChapterTotal = (chapterId: string, type: 'standard' | 'local' | 'performed' = 'standard') => {
    return getVisibleItems(chapterId).reduce((sum, item) => {
          const qty = calculateItemQuantity(item);
          if (type === 'local') return sum + (qty * (item.localPrice || item.unitPrice));
          if (type === 'performed') return sum + ((item.performedQuantity || 0) * item.unitPrice);
          return sum + (qty * item.unitPrice);
    }, 0);
  };

  const [resetModalOpen, setResetModalOpen] = useState(false);
  const resetCme = () => {
    setResetModalOpen(true);
  };

  const addChapter = () => {
    const newChapter: Chapter = { id: crypto.randomUUID(), title: "Nuovo Capitolo", order: chapters.length + 1 };
    setChapters([...chapters, newChapter]);
  };

  const apiBase = (import.meta as any).env?.VITE_API_BASE || '';
  const [debugApi, setDebugApi] = useState<{ base: string; health: string; ai: string }>({ base: apiBase, health: '', ai: '' });
  const runDebugCheck = async () => {
    try {
      const h = await fetch(`${apiBase}/api/health`, { method: 'GET' });
      setDebugApi(prev => ({ ...prev, health: h.ok ? 'ok' : String(h.status) }));
    } catch {
      setDebugApi(prev => ({ ...prev, health: 'fail' }));
    }
    try {
      const r = await fetch(`${apiBase}/api/ai/chat`, { method: 'HEAD' });
      setDebugApi(prev => ({ ...prev, ai: r.status === 404 ? '404' : String(r.status) }));
    } catch {
      setDebugApi(prev => ({ ...prev, ai: 'fail' }));
    }
  };
  useEffect(() => { runDebugCheck(); }, []);

  const [proposing, setProposing] = useState(false);
  const cleanJson = (s: string) => s.replace(/```json/gi, '').replace(/```/g, '').trim();
  const proposeStructure = async () => {
    if (!settings.projectDescription || settings.projectDescription.trim().length < 10) {
      setModalTitle('Descrizione mancante');
      setModalMessage('Compila la descrizione dei lavori per proporre la struttura.');
      setModalOpen(true);
      return;
    }
    setProposing(true);
    try {
      const messages = [
        { role: 'system', content: 'Sei un Direttore Lavori esperto. Proponi una struttura di capitoli cronologicamente sensata per eseguire i lavori. IMPORTANTE: Usa "a corpo" invece di "lotto". Usa "cad" o "nr" invece di "n.". Esempio: "cad", "m²", "m³", "kg", "a corpo".' },
        { role: 'user', content: `Descrizione lavori:\n${settings.projectDescription}\n\nOutput JSON:\n{"chapters":[{"title":"...", "items":[{"description":"...", "uom":"..."}]}]}` }
      ];
      const API_BASE = (import.meta as any).env?.VITE_API_BASE || '';
      const res = await fetch(`${API_BASE}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-chat', messages, max_tokens: 2000, temperature: 0.2 })
      });
      if (!res.ok) {
        const errText = await res.text();
        const status = res.status;
        if (status === 404) {
          setModalTitle('Backend non raggiungibile');
          setModalMessage('Verifica che il backend sia attivo su VITE_API_BASE e che /api/ai/chat sia disponibile.');
          setModalOpen(true);
          setProposing(false);
          return;
        }
        if (status === 500) {
          setModalTitle('Configurazione AI mancante');
          setModalMessage('Configura DEEPSEEK_API_KEY nel backend.');
          setModalOpen(true);
          setProposing(false);
          return;
        }
        throw new Error(errText);
      }
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content || '';
      if (!content) throw new Error('Nessun contenuto AI');
      let parsed: any = null;
      try { parsed = JSON.parse(cleanJson(content)); } catch {}
      if (!parsed?.chapters || !Array.isArray(parsed.chapters)) throw new Error('Formato non valido');
      const baseOrder = chapters.length;
      let orderCursor = baseOrder;
      const newChapters: Chapter[] = [];
      const newItems: Item[] = [];
      parsed.chapters.forEach((ch: any) => {
        orderCursor += 1;
        const chId = crypto.randomUUID();
        newChapters.push({ id: chId, title: String(ch.title || `Capitolo ${orderCursor}`), order: orderCursor });
        (ch.items || []).forEach((it: any, idx: number) => {
          newItems.push({
            id: crypto.randomUUID(),
            chapterId: chId,
            code: '00.00',
            description: String(it.description || `Voce ${idx + 1}`),
            uom: String(it.uom || 'cad'),
            quantity: 0,
            unitPrice: Number(it.unitPrice || 0),
            performedQuantity: 0,
            measurements: [],
            isNewPrice: false,
            notes: '',
            isApproved: true
          });
        });
      });
      setChapters(prev => [...prev, ...newChapters]);
      setItems(prev => [...prev, ...newItems]);
    } catch (e: any) {
      setModalTitle('Errore AI');
      setModalMessage(String(e?.message || 'Impossibile proporre la struttura. Riprova tra poco.'));
      setModalOpen(true);
    } finally {
      setProposing(false);
    }
  };

  const updateItem = (id: string, updates: Partial<Item>) => { 
    setItems((prevItems: Item[]) => prevItems.map(i => i.id === id ? { ...i, ...updates } : i));
  };

  const updateItemMeasurements = (id: string, measurements: Measurement[]) => {
    setItems((prevItems: Item[]) => prevItems.map(i => i.id === id ? { ...i, measurements } : i));
  };

  const addItemFromLibrary = (chapterId: string, libItem: PriceLibraryItem) => {
    const fullDesc = [libItem.superCategory, libItem.category, libItem.subChapter, libItem.description].filter(Boolean).join('\n');
    const newItem: Item = {
        id: crypto.randomUUID(), 
        chapterId, 
        code: libItem.code, 
        subChapter: libItem.subChapter,
        description: fullDesc, 
        uom: libItem.uom || UnitOfMeasure.CAD, 
        quantity: 0, 
        performedQuantity: 0, 
        unitPrice: libItem.price,
        superCategory: libItem.superCategory,
        category: libItem.category,
        safety: libItem.safety ? { percentage: libItem.safety.percentage, unitCost: libItem.safety.unitCost } : { percentage: 0, unitCost: 0 },
        manpowerIncidence: libItem.manpowerIncidence, 
        notes: libItem.category ? `Cat: ${libItem.category}` : "",
        measurements: [], isNewPrice: false, isApproved: true
    };
    setItems((prev: Item[]) => [...prev, newItem]);
    setSearchTerm(null);
  };

  const deleteItem = (id: string) => setItems((items: Item[]) => items.filter(i => i.id !== id));

  const deleteChapter = (chapterId: string) => {
    if (window.confirm("Sei sicuro di voler eliminare questo capitolo e tutte le voci contenute?")) {
      setChapters((prev) => prev.filter(c => c.id !== chapterId));
      setItems((prevItems) => prevItems.filter(i => i.chapterId !== chapterId));
    }
  };

  const handleEnrichDescription = async (item: Item) => {
      setLoadingAi(item.id);
      const improvedDescription = await onEnrichDescription(item.description);
      setLoadingAi(null);
      if(improvedDescription) updateItem(item.id, { description: improvedDescription });
  };

  const handleSearchLocalPrice = async (item: Item) => {
      if (!settings.city) { setModalTitle('Campo obbligatorio'); setModalMessage('Imposta la Città.'); setModalOpen(true); return; }
      setLoadingAi(item.id);
      const result = await onFindLocalPrice(item.description, settings.city, settings.region);
      setLoadingAi(null);
      if (result) updateItem(item.id, { localPrice: result.price, localPriceSource: result.source });
  };

  const bimGroups = useMemo(() => {
    const groups: Record<string, BimGroup> = {};
    ifcEntities.forEach(entity => {
      const typeStr = entity.type.replace('IFC', '');
      entity.layers.forEach(layer => {
        const matCode = layer.swMaterialCode || "N/A";
        const swCap = layer.swChapter || "N/A";
        const key = `${typeStr}|${matCode}|${swCap}`;
        const layerQty = (layer.id.startsWith('vlayer') && entity.layers.length === 1) ? entity.quantity : ((layer.swArea || 0) * (layer.swThickness || 1));
        if (!groups[key]) {
          groups[key] = { key, type: typeStr, materialCode: matCode, materialName: layer.materialName || "Materiale Ignoto", swChapter: swCap, totalQuantity: 0, elementIds: [], count: 0 };
        }
        groups[key].totalQuantity += layerQty;
        groups[key].count += 1;
        groups[key].elementIds.push(entity.id);
      });
    });
    return Object.values(groups).sort((a, b) => a.materialName.localeCompare(b.materialName));
  }, [ifcEntities]);

  const handleContextMenu = (e: React.MouseEvent, itemId: string) => {
      e.preventDefault();
      setContextMenu({ x: e.pageX, y: e.pageY, itemId });
  };

  const handleLinkBimGroup = (group: BimGroup) => {
      if (!contextMenu) return;
      const uniqueIds = Array.from(new Set(group.elementIds)).sort((a,b) => Number(a) - Number(b));
      const idsList = uniqueIds.join(', ');
      updateItem(contextMenu.itemId, { linkedIfcId: group.key, quantity: group.totalQuantity, notes: `BIM Group: ${group.materialName} (${group.type}) - Cap: ${group.swChapter}\nElementi inclusi: #${idsList}` });
      setContextMenu(null);
  };

  const handleUnlinkBim = () => { 
      if (!contextMenu) return; 
      updateItem(contextMenu.itemId, { linkedIfcId: undefined, quantity: 0, notes: '' }); // Reset quantity and notes too to ensure clean state
      setContextMenu(null); 
  };

  useEffect(() => { const closeMenu = () => setContextMenu(null); window.addEventListener('click', closeMenu); return () => window.removeEventListener('click', closeMenu); }, []);

  const toggleMeasurements = (itemId: string) => setExpandedMeasurements(prev => ({ ...prev, [itemId]: !prev[itemId] }));
  // const toggleItemNotes = (itemId: string) => setExpandedItemNotes(prev => ({ ...prev, [itemId]: !prev[itemId] })); // Removed
  const toggleChapterNotes = (chapterId: string) => setExpandedChapterNotes(prev => ({ ...prev, [chapterId]: !prev[chapterId] }));

  const addItemNote = (itemId: string) => {
    setItems(prev => prev.map(i => {
        if (i.id !== itemId) return i;
        const newNote: ItemNote = { id: crypto.randomUUID(), content: '' };
        return { ...i, notesList: [...(i.notesList || []), newNote] };
    }));
  };

  const updateItemNote = (itemId: string, noteId: string, updates: Partial<ItemNote>) => {
    setItems(prev => prev.map(i => {
        if (i.id !== itemId) return i;
        return { ...i, notesList: i.notesList?.map(n => n.id === noteId ? { ...n, ...updates } : n) };
    }));
  };

  const removeItemNote = (itemId: string, noteId: string) => {
    setItems(prev => prev.map(i => {
        if (i.id !== itemId) return i;
        return { ...i, notesList: i.notesList?.filter(n => n.id !== noteId) };
    }));
  };

  const addMeasurementRow = (itemId: string) => {
    const item = items.find(i => i.id === itemId);
    if (!item) return;
    const newMeasurement: Measurement = { id: crypto.randomUUID(), description: '', parts: 1, length: 0, width: 0, height: 0 };
    updateItemMeasurements(itemId, [...(item.measurements || []), newMeasurement]);
    setExpandedMeasurements(prev => ({ ...prev, [itemId]: true }));
  };

  const removeMeasurementRow = (itemId: string, mId: string) => {
    const item = items.find(i => i.id === itemId);
    if (!item) return;
    updateItemMeasurements(itemId, item.measurements.filter(m => m.id !== mId));
  };

  const updateMeasurementValue = (itemId: string, mId: string, updates: Partial<Measurement>) => {
    const item = items.find(i => i.id === itemId);
    if (!item) return;
    updateItemMeasurements(itemId, item.measurements.map(m => m.id === mId ? { ...m, ...updates } : m));
  };

  const hasLocalPrices = items.some(i => i.localPrice !== undefined);
  const showMarketCols = (viewOptions.showMarket ?? true) && hasLocalPrices;
  
  // Ottimizzazione: uso stile inline per grid template dinamico (Tailwind non supporta classi dinamiche complesse)
  // Descrizione è l'unica colonna flessibile (1fr) per occupare tutto lo spazio residuo.
  // Riduco le larghezze fisse per far stare tutto.
  // Azioni fissato a 160px.
  const gridTemplate = `50px 80px minmax(200px, 1fr) 40px 70px 70px 90px 90px 90px ${viewOptions.showSafety ? '50px 70px 90px ' : ''}${viewOptions.showManpower ? '60px 80px ' : ''}${showMarketCols ? '80px 80px 70px ' : ''}160px`;

  // Stile per il container griglia che forza l'occupazione totale
  const gridContainerStyle = {
    display: 'grid',
    gridTemplateColumns: gridTemplate,
    width: '100%'
  };

  const chapterPositionMap = useMemo(() => {
    const sorted = [...chapters].sort((a,b) => a.order - b.order);
    const map: Record<string, number> = {};
    sorted.forEach((c, idx) => { map[c.id] = idx + 1; });
    return map;
  }, [chapters]);

  const addChapterNote = (chapterId: string) => {
    setChapters(prev => prev.map(c => {
        if (c.id !== chapterId) return c;
        const newNote: ChapterNote = { id: crypto.randomUUID(), content: '' };
        return { ...c, notesList: [...(c.notesList || []), newNote] };
    }));
    setExpandedChapterNotes(prev => ({ ...prev, [chapterId]: true }));
  };

  const updateChapterNote = (chapterId: string, noteId: string, content: string) => {
    setChapters(prev => prev.map(c => {
        if (c.id !== chapterId) return c;
        return { ...c, notesList: c.notesList?.map(n => n.id === noteId ? { ...n, content } : n) };
    }));
  };

  const removeChapterNote = (chapterId: string, noteId: string) => {
    setChapters(prev => prev.map(c => {
        if (c.id !== chapterId) return c;
        return { ...c, notesList: c.notesList?.filter(n => n.id !== noteId) };
    }));
  };

  const [dragState, setDragState] = useState<{ itemId: string; fromChapterId: string } | null>(null);

  const moveItem = (itemId: string, destChapterId: string, beforeItemId?: string, place: 'before' | 'end' = 'before') => {
    setItems((prev: Item[]) => {
      const srcIndex = prev.findIndex(i => i.id === itemId);
      if (srcIndex < 0) return prev;
      const srcItem = prev[srcIndex];
      const newItem = { ...srcItem, chapterId: destChapterId };
      const without = prev.filter(i => i.id !== itemId);
      let destIndex = -1;
      if (place === 'end') {
        const lastIndex = without.reduce((acc, it, idx) => it.chapterId === destChapterId ? idx : acc, -1);
        destIndex = lastIndex + 1;
      } else if (beforeItemId) {
        destIndex = without.findIndex(i => i.id === beforeItemId);
        if (destIndex < 0) destIndex = without.findIndex(i => i.chapterId === destChapterId);
        if (destIndex < 0) destIndex = without.length;
      } else {
        destIndex = without.findIndex(i => i.chapterId === destChapterId);
        if (destIndex < 0) destIndex = without.length;
      }
      return [...without.slice(0, destIndex), newItem, ...without.slice(destIndex)];
    });
  };

  const [performedEdit, setPerformedEdit] = useState<Record<string, string>>({});
  const [expandedBimInfo, setExpandedBimInfo] = useState<Record<string, boolean>>({});

  const toggleBimInfo = (e: React.MouseEvent, itemId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setExpandedBimInfo(prev => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  return (
    <div className="space-y-6 pb-32 w-full">
      <ConfirmModal open={modalOpen} title={modalTitle} message={modalMessage} onClose={()=>setModalOpen(false)} />
      <DecisionModal 
        open={resetModalOpen} 
        title="Reset Computo Metrico" 
        message="Sei sicuro di voler svuotare interamente il computo metrico? Questa azione cancellerà tutti i capitoli e le voci inserite e NON è reversibile." 
        onConfirm={() => { setChapters([]); setItems([]); setResetModalOpen(false); }} 
        onCancel={() => setResetModalOpen(false)} 
        isDanger={true}
        confirmText="Svuota Tutto"
      />
      {/* Search Modal Overlay */}
      {searchTerm && (
          <div className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-200">
              <div className="bg-slate-800 w-full max-w-4xl max-h-[85vh] rounded-[5px] border border-slate-700 shadow-2xl flex flex-col overflow-hidden">
                  <div className="p-8 border-b border-slate-700 bg-slate-900/50">
                      <div className="flex justify-between items-center mb-6">
                          <h3 className="text-xl font-black text-white uppercase tracking-tighter text-white">Ricerca in {libraryFileName || 'Prezzario'}</h3>
                          <button onClick={() => setSearchTerm(null)} className="text-slate-500 hover:text-white text-2xl font-black">✕</button>
                      </div>
                      <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 opacity-40 text-white"><Icons.Search /></span>
                          <input autoFocus type="text" placeholder="Cerca per codice, supercapitolo, capitolo, sub-capitolo o descrizione..." className="w-full bg-slate-950 border border-slate-600 rounded-2xl p-4 pl-12 text-white outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium" value={searchTerm.term} onChange={e => setSearchTerm({...searchTerm, term: e.target.value})} />
                      </div>
                  </div>
                  <div className="flex-grow overflow-y-auto p-4 space-y-3">
                      {filteredLibrary.length > 0 ? filteredLibrary.map((li, idx) => (
                          <div key={idx} onClick={() => addItemFromLibrary(searchTerm.chapterId, li)} className="p-4 bg-slate-900/50 hover:bg-blue-600/10 border border-slate-700 hover:border-blue-500 rounded-[5px] cursor-pointer group transition-all flex flex-col gap-2">
                              <div className="flex justify-between items-start">
                                  <div className="flex flex-col gap-1">
                                      <div className="flex flex-wrap gap-2 mb-1">
                                        <span className="font-mono text-[10px] text-blue-400 font-bold">{li.code}</span>
                                        {li.superCategory && <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter bg-slate-950 px-2 rounded border border-white/5">{li.superCategory}</span>}
                                        {li.category && <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter bg-slate-950 px-2 rounded border border-white/5">{li.category}</span>}
                                      </div>
                                      {li.subChapter && <div className="text-[10px] font-black text-white uppercase tracking-tight bg-blue-900/30 px-2 rounded w-fit mb-1">{li.subChapter}</div>}
                                      <p className="text-slate-200 text-[11px] font-medium leading-relaxed group-hover:text-white transition-colors">{li.description}</p>
                                  </div>
                                  <span className="font-mono text-xs font-black text-green-400 whitespace-nowrap ml-4">€ {formatCurrency(li.price)}</span>
                              </div>
                          </div>
                      )) : <div className="py-20 text-center opacity-30"><p className="font-black uppercase tracking-widest text-xs">Nessun risultato trovato</p></div>}
                  </div>
              </div>
          </div>
      )}

      {/* BIM LINK CONTEXT MENU UI */}
      {contextMenu && createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-transparent" onClick={() => setContextMenu(null)}>
            <div className="fixed bg-slate-900 border border-slate-700 rounded-[5px] shadow-2xl p-4 w-96 animate-in fade-in zoom-in duration-150 backdrop-blur-xl" style={{ top: Math.min(contextMenu.y, window.innerHeight - 450), left: Math.min(contextMenu.x, window.innerWidth - 400) }} onClick={e => e.stopPropagation()}>
              <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-700">
                      <div className="flex items-center gap-2 text-white"> <Icons.Bim /> <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Abbinamento BIM Smart</span> </div>
                      <button onClick={() => setContextMenu(null)} className="text-slate-500 hover:text-white">✕</button>
                  </div>
                  {items.find(i => i.id === contextMenu.itemId)?.linkedIfcId ? (
                      <div className="space-y-3">
                        <div className="p-3 bg-blue-900/20 border border-blue-500/20 rounded text-[10px] text-blue-300">
                            Elemento attualmente abbinato: <span className="font-mono font-bold text-white">{items.find(i => i.id === contextMenu.itemId)?.linkedIfcId}</span>
                        </div>
                        <button onClick={handleUnlinkBim} className="w-full text-left p-3 rounded-[3px] bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-widest border border-red-500/20 transition-all flex items-center gap-3"> <Icons.Trash /> Rimuovi Link BIM </button>
                        <div className="relative">
                            <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Cambia Abbinamento</div>
                            <input type="text" placeholder="Cerca nuovo gruppo..." className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 pl-8 text-[10px] text-white outline-none focus:ring-1 focus:ring-blue-500 mb-2" value={bimSearchTerm} onChange={e => setBimSearchTerm(e.target.value)} />
                            <span className="absolute left-2.5 top-[28px] opacity-30 scale-75 text-white"><Icons.Search /></span>
                            <div className="max-h-40 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                                {bimGroups.filter(g => g.materialName.toLowerCase().includes(bimSearchTerm.toLowerCase())).map(group => (
                                    <button key={group.key} onClick={() => handleLinkBimGroup(group)} className="w-full text-left p-3 rounded-[3px] bg-slate-800/50 hover:bg-blue-600/20 border border-white/5 hover:border-blue-500/30 transition-all group">
                                        <div className="flex justify-between items-start">
                                            <div className="flex flex-col gap-1 min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-black text-slate-100 uppercase truncate leading-tight group-hover:text-blue-400" title={group.materialName}>{group.materialName}</span>
                                                    <span className="text-[7px] font-mono bg-blue-500/10 text-blue-400 px-1.5 rounded-full border border-blue-500/20">{group.materialCode}</span>
                                                </div>
                                            </div>
                                            <div className="text-[10px] font-mono font-black text-blue-400 whitespace-nowrap">{formatNumber(group.totalQuantity)} m³</div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                      </div>
                  ) : (
                      <>
                        <div className="relative">
                            <input type="text" placeholder="Filtra gruppi per materiale, tipo o capitolo..." className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 pl-8 text-[10px] text-white outline-none focus:ring-1 focus:ring-blue-500" value={bimSearchTerm} onChange={e => setBimSearchTerm(e.target.value)} />
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 opacity-30 scale-75 text-white"><Icons.Search /></span>
                        </div>
                        <div className="max-h-80 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                            {bimGroups.filter(g => g.materialName.toLowerCase().includes(bimSearchTerm.toLowerCase())).map(group => (
                                <button key={group.key} onClick={() => handleLinkBimGroup(group)} className="w-full text-left p-3 rounded-[3px] bg-slate-800/50 hover:bg-blue-600/20 border border-white/5 hover:border-blue-500/30 transition-all group">
                                    <div className="flex justify-between items-start">
                                        <div className="flex flex-col gap-1 min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-black text-slate-100 uppercase truncate leading-tight group-hover:text-blue-400" title={group.materialName}>{group.materialName}</span>
                                                <span className="text-[7px] font-mono bg-blue-500/10 text-blue-400 px-1.5 rounded-full border border-blue-500/20">{group.materialCode}</span>
                                            </div>
                                            <div className="flex gap-2"> <span className="text-[7px] font-mono text-slate-500 font-bold uppercase tracking-widest">{group.type}</span> <span className="text-[7px] font-mono text-slate-400 font-bold italic">Cap: {group.swChapter}</span> </div>
                                        </div>
                                        <div className="flex flex-col items-end ml-3"> <div className="text-[10px] font-mono font-black text-blue-400 whitespace-nowrap">{formatNumber(group.totalQuantity)} m³</div> <div className="text-[7px] font-black text-slate-500 uppercase flex items-center gap-1 opacity-60">Σ {group.count} elem.</div> </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                      </>
                  )}
              </div>
          </div>
          </div>,
          document.body
      )}

      {/* Editor Header */}
      <div className="bg-transparent p-6 rounded-[5px] shadow-xl border border-slate-700 sticky top-4 z-40 backdrop-blur-md space-y-4">
         <div className="flex justify-between items-center">
            <div>
                <h2 className="text-2xl font-black text-white uppercase tracking-tight border-b border-blue-500 pb-1">{title}</h2>
                <div className="flex gap-4 mt-1">
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Voci Totali: <span className="text-blue-400">{items.length}</span></p>
                    <div className="flex gap-2">
                        <label className="flex items-center gap-2 cursor-pointer text-[9px] font-black uppercase text-amber-500"><input type="checkbox" checked={viewOptions.showSafety} onChange={e => setViewOptions({...viewOptions, showSafety: e.target.checked})} className="rounded bg-slate-900 border-slate-700" /> Sicurezza</label>
                        <label className="flex items-center gap-2 cursor-pointer text-[9px] font-black uppercase text-teal-500"><input type="checkbox" checked={viewOptions.showManpower} onChange={e => setViewOptions({...viewOptions, showManpower: e.target.checked})} className="rounded bg-slate-900 border-slate-700" /> Manodopera</label>
                    <label className="flex items-center gap-2 cursor-pointer text-[9px] font-black uppercase text-blue-500"><input type="checkbox" checked={viewOptions.showMarket ?? true} onChange={e => setViewOptions({...viewOptions, showMarket: e.target.checked})} className="rounded bg-slate-900 border-slate-700" /> Mercato</label>
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={addChapter} className="bg-blue-600 text-white px-6 py-2.5 rounded-[3px] hover:bg-blue-500 shadow-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition-all active:scale-95 text-white"><Icons.Plus /> Nuovo Capitolo</button>
              <button onClick={proposeStructure} className="bg-blue-600 text-white px-6 py-2.5 rounded-[3px] hover:bg-blue-500 shadow-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition-all active:scale-95">
                {proposing ? <div className="animate-spin h-3 w-3 border-2 border-white rounded-full border-t-transparent"></div> : <Icons.AiEnrich />}
                PROPONI STRUTTURA
              </button>
              <button onClick={resetCme} className="bg-red-600/10 text-red-500 hover:bg-red-600 hover:text-white px-6 py-2.5 rounded-[3px] shadow-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition-all active:scale-95 border border-red-500/20">
                <Icons.Trash /> RESET CME
              </button>
              {renderPrintButton ? renderPrintButton() : null}
            </div>
         </div>
         <div className="flex flex-wrap gap-4 pt-4 border-t border-slate-700">
            <div className="flex items-center gap-2 text-white"> <Icons.Filter /> <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Filtra CME:</span> </div>
            <div className="flex gap-2">
                <select value={filterSuperChapter} onChange={e => { setFilterSuperChapter(e.target.value); setFilterChapter('all'); }} className="bg-slate-900 border border-slate-600 rounded-lg px-3 py-1.5 text-[10px] font-black text-slate-200 outline-none focus:ring-1 focus:ring-blue-500">
                    <option value="all">Tutti i SuperCapitoli</option>
                    {superChaptersList.map(sc => <option key={sc} value={sc}>{sc}</option>)}
                </select>
                <select value={filterChapter} onChange={e => setFilterChapter(e.target.value)} className="bg-slate-900 border border-slate-600 rounded-lg px-3 py-1.5 text-[10px] font-black text-slate-200 outline-none focus:ring-1 focus:ring-blue-500">
                    <option value="all">Tutti i Capitoli</option>
                    {chaptersList.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>
         </div>
      </div>

      {chapters.sort((a,b) => a.order - b.order).map((chapter) => {
        const visibleItems = getVisibleItems(chapter.id);
        const chapterTotal = getChapterTotal(chapter.id, 'standard');
        const performedTotal = getChapterTotal(chapter.id, 'performed');
        const percentage = chapterTotal > 0 ? (performedTotal / chapterTotal) * 100 : 0;
        
        if (visibleItems.length === 0 && (filterSuperChapter !== 'all' || filterChapter !== 'all')) return null;
        return (
            <div key={chapter.id} className="bg-slate-800 rounded-[5px] shadow-2xl border border-slate-700 overflow-hidden mb-10 w-full">
            <div className="bg-slate-900/80 p-5 border-b border-slate-700 flex justify-between items-center">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center font-black text-white shadow-xl text-xs flex-shrink-0">{chapter.order}</div>
                    
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="relative flex-1 min-w-0">
                            <AutoResizeTextarea 
                                value={chapter.title} 
                                onChange={e => setChapters(chapters.map(c => c.id === chapter.id ? {...c, title: e.target.value} : c))} 
                                className="w-full font-black text-lg bg-transparent border-none focus:ring-0 text-white uppercase p-0 resize-none overflow-hidden leading-tight" 
                            />
                        </div>
                        <button onClick={() => addChapterNote(chapter.id)} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all active:scale-95 flex-shrink-0 ${expandedChapterNotes[chapter.id] || (chapter.notesList && chapter.notesList.length > 0) ? 'text-blue-400 bg-blue-600/20' : 'text-slate-500 hover:text-blue-400 hover:bg-slate-800'}`} title="Aggiungi Nota Capitolo">
                            <Icons.Note />
                        </button>
                    </div>

                    <div className="flex flex-col min-w-[200px] px-4 border-l border-slate-700/50 ml-2 justify-center">
                        <div className="flex justify-between items-center mb-1">
                            <div className="text-[8px] text-slate-500 uppercase font-black">Valore Maturato</div>
                            <div className="text-[9px] font-mono font-bold text-emerald-400">{formatNumber(percentage)}%</div>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-[5px] border border-white/10 overflow-hidden relative">
                            <div className="h-full bg-gradient-to-r from-emerald-400 to-blue-500 transition-all duration-500 ease-out" style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}></div>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <div className="text-right"> <div className="text-[8px] text-slate-500 uppercase font-black mb-1">Preventivo Capitolo</div> <div className="font-mono font-black text-white text-lg leading-none">€ {formatCurrency(getChapterTotal(chapter.id, 'standard'))}</div> </div>
                    <button onClick={() => deleteChapter(chapter.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:text-red-500 hover:bg-red-500/10 transition-all active:scale-95" title="Elimina Capitolo">
                        <Icons.Trash />
                    </button>
                </div>
            </div>

            {expandedChapterNotes[chapter.id] && chapter.notesList && chapter.notesList.length > 0 && (
                <div className="bg-slate-950 p-4 border-b border-slate-700 animate-in slide-in-from-top pl-16">
                    <div className="space-y-2">
                        {chapter.notesList.map((note, index) => (
                            <div key={note.id} className="flex gap-3 items-start">
                                <div className="flex-1">
                                    <div className="text-[9px] font-black uppercase text-slate-500 mb-1">Nota Capitolo {index + 1}</div>
                                    <AutoResizeTextarea
                                        value={note.content}
                                        onChange={e => updateChapterNote(chapter.id, note.id, e.target.value)}
                                        className="w-full bg-transparent border border-slate-700/50 rounded p-2 text-slate-300 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                                    />
                                </div>
                                <button onClick={() => removeChapterNote(chapter.id, note.id)} className="mt-6 text-slate-600 hover:text-red-500 transition-colors"><Icons.Trash /></button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="overflow-x-auto">
            <div className="min-w-full align-middle">
            <div className="grid bg-slate-900 text-slate-500 text-[8px] font-black uppercase tracking-widest border-b border-slate-700" style={gridContainerStyle}>
                <div className="p-3 border-r border-slate-800 text-center">Pos.</div>
                <div className="p-3 border-r border-slate-800 text-center">Codice</div>
                <div className="p-3 border-r border-slate-800">Descrizione Articolo</div>
                <div className="p-3 border-r border-slate-800 text-center">U.M.</div>
                <div className="p-3 border-r border-slate-800 text-right">Quantità</div>
                <div className="p-3 border-r border-slate-800 text-right">Prezzo Unit.</div>
                <div className="p-3 border-r border-slate-800 text-right">Q.Eseg.</div>
                <div className="p-3 border-r border-slate-800 text-right">Imp.Eseg.</div>
                <div className="p-3 border-r border-slate-800 text-right">Importo Tot.</div>
                {viewOptions.showSafety && (
                  <>
                    <div className="p-3 border-r border-slate-800 text-right">% SIC</div>
                    <div className="p-3 border-r border-slate-800 text-right">Quota Sic.</div>
                    <div className="p-3 border-r border-slate-800 text-right">Tot.Sic.</div>
                  </>
                )}
                {viewOptions.showManpower && (
                  <>
                    <div className="p-3 border-r border-slate-800 text-right">% MO</div>
                    <div className="p-3 border-r border-slate-800 text-right">Tot.MO</div>
                  </>
                )}
                {showMarketCols && (
                  <>
                    <div className="p-3 border-r border-slate-800 text-right">MKT Loc.</div>
                    <div className="p-3 border-r border-slate-800 text-right">Tot. MKT</div>
                    <div className="p-3 border-r border-slate-800 text-right">Diff.</div>
                  </>
                )}
                <div className="p-3 text-center min-w-[150px]">Azioni</div>
            </div>

            <div className="divide-y divide-slate-700 w-full overflow-hidden">
                <div className="h-6 bg-slate-900/20 flex items-center justify-center text-[8px] text-slate-500"
                     onDragOver={e => e.preventDefault()}
                     onDrop={() => { if (dragState) { moveItem(dragState.itemId, chapter.id, undefined, 'before'); setDragState(null); } }}>
                    Trascina qui per inserire all'inizio
                </div>
                {visibleItems.map((item, idx) => {
                    // LEGACY SUPPORT: If item has linkedIfcId but no ID list in notes, try to extract from legacy format or just show linkedIfcId
                    let linkedIds: string[] = [];
                    if (item.linkedIfcId) {
                         if (item.notes.includes('#')) {
                             linkedIds = item.notes.split('#').pop()?.split(', ').filter(id => id.trim().length > 0) || [];
                         } else {
                             // Fallback for legacy items without '#' list
                             linkedIds = [item.linkedIfcId];
                         }
                    }

                    const calculatedQty = calculateItemQuantity(item);
                    const isMeasured = item.measurements && item.measurements.length > 0;
                    const posLabel = `${chapterPositionMap[chapter.id]}.${idx + 1}`;
                    return (
                        <React.Fragment key={item.id}>
                        <div className="grid group transition-all duration-200 hover:bg-slate-750/50 border-b border-slate-600 relative items-stretch h-auto" style={gridContainerStyle} onContextMenu={e => handleContextMenu(e, item.id)}
                             draggable
                             onDragStart={(e) => { setDragState({ itemId: item.id, fromChapterId: chapter.id }); e.dataTransfer.setData('text/plain', item.id); }}
                             onDragOver={(e) => e.preventDefault()}
                             onDrop={() => { if (dragState && dragState.itemId !== item.id) { moveItem(dragState.itemId, chapter.id, item.id, 'before'); setDragState(null); } }}>
                            <div className="border-r border-slate-700 p-2 text-center text-[11px] font-black text-slate-300 flex items-start justify-center h-full pt-3">{posLabel}</div>
                            <div className="border-r border-slate-700 p-2 flex flex-col items-center justify-start pt-3 gap-1 relative bg-slate-900/10 h-full">
                                <input value={item.code} onChange={e => updateItem(item.id, {code: e.target.value})} className="w-full bg-transparent text-center font-mono text-[11px] outline-none text-slate-300 font-black tracking-tight" />
                                {item.linkedIfcId && !isMeasured && (
                                    <div className="relative">
                                        <button onClick={(e) => toggleBimInfo(e, item.id)} className={`flex items-center gap-1.5 px-2 py-1 rounded border transition-all cursor-pointer ${expandedBimInfo[item.id] ? 'bg-blue-600 border-blue-500 text-white' : 'bg-blue-600/20 border-blue-500/30 text-blue-400 hover:bg-blue-600/30'}`}>
                                            <div className="scale-125 origin-center flex"><Icons.Bim /></div>
                                            <span className={`text-[8px] font-black uppercase tracking-tighter ${expandedBimInfo[item.id] ? 'text-white' : 'text-blue-400'}`}>BIM</span>
                                        </button>
                                        {expandedBimInfo[item.id] && linkedIds && linkedIds.length > 0 && createPortal(
                                            <div className="fixed z-[9999] bg-slate-900 border border-slate-700 rounded shadow-2xl p-3 w-64 backdrop-blur-md animate-in fade-in zoom-in-95 duration-100" style={{ 
                                                top: document.getElementById(`bim-btn-${item.id}`)?.getBoundingClientRect().bottom ?? 0, 
                                                left: document.getElementById(`bim-btn-${item.id}`)?.getBoundingClientRect().left ?? 0 
                                            }}>
                                                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 border-b border-white/10 pb-1 flex justify-between">
                                                    <span>Elementi Associati ({linkedIds.length})</span>
                                                    <span className="cursor-pointer hover:text-white" onClick={(e) => toggleBimInfo(e, item.id)}>✕</span>
                                                </div>
                                                <div className="flex flex-wrap gap-1 max-h-40 overflow-y-auto custom-scrollbar">
                                                    {linkedIds.map(id => <span key={id} className="text-[9px] font-mono font-bold text-blue-400 bg-blue-900/20 px-1.5 py-0.5 rounded border border-blue-500/20 tracking-tighter whitespace-nowrap">#{id}</span>)}
                                                </div>
                                            </div>,
                                            document.body
                                        )}
                                        {/* Hidden anchor for positioning if needed, but we use the button id */}
                                        <div id={`bim-btn-${item.id}`} className="absolute bottom-0 left-0 w-full h-0" />
                                    </div>
                                )}
                                {isMeasured && <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-600/20 border border-purple-500/30 text-white"> <Icons.Measurements /> <span className="text-[7px] font-black text-purple-400 uppercase tracking-tighter">MANUALE</span> </div>}
                                {!item.linkedIfcId && !isMeasured && calculatedQty === 0 && <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-600/20 border border-red-500/30 text-white"> <span className="text-[7px] font-black text-red-400 uppercase tracking-tighter">NON VALORIZZATO</span> </div>}
                            </div>
                            <div className="border-r border-slate-700 p-0 flex flex-col h-full min-h-[60px]">
                            <AutoResizeTextarea value={item.description} onChange={e => updateItem(item.id, {description: e.target.value})} className="w-full bg-transparent px-3 py-3 resize-none outline-none text-slate-100 text-[11px] leading-tight font-sans font-medium flex-grow border-none focus:ring-0" />
                            </div>
                            <div className="border-r border-slate-700 p-2 text-center text-[11px] font-black text-white flex items-start justify-center lowercase h-full pt-3">{item.uom}</div>
                            <div className={`border-r border-slate-700 p-2 ${isMeasured ? 'bg-purple-900/10' : item.linkedIfcId ? 'bg-blue-900/10' : ''} flex items-start pt-3`}>
                                <NumericInput value={calculatedQty} onCommit={val => updateItem(item.id, {quantity: val})} className={`w-full bg-transparent text-right px-3 outline-none font-mono text-[11px] font-bold py-0 leading-tight ${isMeasured ? 'text-purple-400' : item.linkedIfcId ? 'text-blue-400' : 'text-white'}`} disabled={!!item.linkedIfcId || isMeasured} />
                            </div>
                            <div className="border-r border-slate-700 p-2 flex items-start pt-3 px-3">
                                <span className="text-blue-300 text-[11px] font-mono font-black mr-1 leading-tight">€</span>
                                <NumericInput value={item.unitPrice} onCommit={val => updateItem(item.id, {unitPrice: val})} className="w-full bg-transparent text-right px-0 font-mono text-blue-300 font-bold outline-none text-[11px] py-0 leading-tight" />
                            </div>
                            <div className="border-r border-slate-700 p-2 bg-blue-900/10 flex items-start pt-3">
                                <input 
                                  type="text" 
                                  value={performedEdit[item.id] ?? formatNumber(item.performedQuantity || 0)} 
                                  onFocus={() => setPerformedEdit(prev => ({ ...prev, [item.id]: String(item.performedQuantity || 0).replace('.', ',') }))}
                                  onChange={e => setPerformedEdit(prev => ({ ...prev, [item.id]: e.target.value.replace('.', ',') }))}
                                  onBlur={() => { const val = parseItalianNumber(performedEdit[item.id] ?? ''); setPerformedEdit(prev => { const next = { ...prev }; delete next[item.id]; return next; }); updateItem(item.id, { performedQuantity: val }); }}
                                  className="w-full bg-transparent text-right px-3 outline-none font-mono text-blue-400 text-[11px] py-0 leading-tight" 
                                />
                            </div>
                            <div className="border-r border-slate-700 p-2 bg-green-900/10 text-right font-mono font-black text-green-500 text-[11px] flex items-start justify-end pt-3">€ {formatCurrency((item.performedQuantity || 0) * item.unitPrice)}</div>
                            <div className="border-r border-slate-700 p-2 text-right font-mono font-black text-white text-[11px] flex items-start justify-end bg-slate-900/20 pt-3">€ {formatCurrency(calculatedQty * item.unitPrice)}</div>
                            {viewOptions.showSafety && (
                                <>
                                    <div className="border-r border-slate-700 p-2 text-right text-[11px] text-amber-500 font-bold flex items-start justify-end pt-3">
                                        {item.safety?.percentage ? `${formatNumber(item.safety.percentage)}%` : '0,00%'}
                                    </div>
                                    <div className="border-r border-slate-700 p-2 flex items-start justify-end bg-amber-900/5 px-2 pt-3">
                                        <span className="text-amber-500 text-[11px] font-mono mr-1 leading-tight">€</span>
                                        <input type="text" className="w-full bg-transparent text-right outline-none font-mono text-amber-500 text-[11px] py-0 leading-tight" value={formatNumber(item.safety?.unitCost || 0)} onChange={e => {
                                            const newCost = parseItalianNumber(e.target.value);
                                            const newPerc = item.unitPrice > 0 ? (newCost / item.unitPrice) * 100 : 0;
                                            updateItem(item.id, { safety: { percentage: newPerc, unitCost: newCost } });
                                        }} />
                                    </div>
                                    <div className="border-r border-slate-700 p-2 text-right font-bold text-[11px] text-amber-600 bg-amber-900/10 flex items-start justify-end whitespace-nowrap pt-3">€ {formatCurrency(calculatedQty * (item.safety?.unitCost || 0))}</div>
                                </>
                            )}
                            {viewOptions.showManpower && (
                                <>
                                    <div className="border-r border-slate-700 p-2 text-right text-[11px] text-teal-400 font-bold flex items-start justify-end pt-3">
                                        <input type="text" className="w-full bg-transparent text-right outline-none font-mono text-teal-400 text-[11px] py-0 leading-tight" value={formatNumber(item.manpowerIncidence || 0)} onChange={e => updateItem(item.id, { manpowerIncidence: parseItalianNumber(e.target.value) })} /> <span className="ml-0.5 text-[11px] font-mono leading-tight self-start">%</span>
                                    </div>
                                    <div className="border-r border-slate-700 p-2 text-right text-[11px] text-teal-500 font-bold flex items-start justify-end whitespace-nowrap pt-3">€ {formatCurrency(calculatedQty * item.unitPrice * ((item.manpowerIncidence || 0) / 100))}</div>
                                </>
                            )}
                            {showMarketCols && (
                                <>
                                    <div className="border-r border-slate-700 p-2 text-right text-[11px] text-blue-400 font-black flex items-start justify-end whitespace-nowrap pt-3">{item.localPrice ? `€ ${formatCurrency(item.localPrice)}` : '-'}</div>
                                    <div className="border-r border-slate-700 p-2 text-right text-[11px] text-blue-500 font-black flex items-start justify-end whitespace-nowrap pt-3">{item.localPrice ? `€ ${formatCurrency(calculatedQty * item.localPrice)}` : '-'}</div>
                                    <div className={`border-r border-slate-700 p-2 text-right text-[11px] font-black flex items-start justify-end whitespace-nowrap pt-3 ${
                                        item.localPrice 
                                            ? ((calculatedQty * item.unitPrice) - (calculatedQty * item.localPrice)) > 0 
                                                ? 'text-green-500' 
                                                : ((calculatedQty * item.unitPrice) - (calculatedQty * item.localPrice)) < 0
                                                    ? 'text-red-500'
                                                    : 'text-slate-500'
                                            : 'text-slate-500'
                                    }`}>
                                        {item.localPrice 
                                            ? `€ ${formatCurrency((calculatedQty * item.unitPrice) - (calculatedQty * item.localPrice))}` 
                                            : '-'
                                        }
                                    </div>
                                </>
                            )}
                            <div className="flex justify-center items-start gap-1 p-1 bg-slate-900/30 text-white pt-2">
                                <button title="Aggiungi Nota" onClick={() => addItemNote(item.id)} className={`w-7 h-7 rounded-[3px] flex items-center justify-center transition-all hover:bg-slate-700 active:scale-90 ${(item.notes || (item.notesList && item.notesList.length > 0)) ? 'text-blue-400' : 'text-slate-500 hover:text-blue-400'}`}><Icons.Note /></button>
                                <button title="Misurazioni" onClick={() => toggleMeasurements(item.id)} className={`w-7 h-7 rounded-[3px] flex items-center justify-center transition-all hover:bg-slate-700 active:scale-90 ${expandedMeasurements[item.id] ? 'text-purple-400 bg-purple-900/20' : 'text-slate-500'}`}><Icons.Measurements /></button>
                                <button title="Market AI" onClick={() => handleSearchLocalPrice(item)} className="w-7 h-7 rounded-[3px] flex items-center justify-center text-slate-500 hover:text-blue-400 transition-all hover:bg-slate-700 active:scale-90">
                                    {loadingAi === item.id ? <div className="animate-spin h-3 w-3 border-2 border-blue-500 rounded-full border-t-transparent"></div> : <Icons.AiMarket />}
                                </button>
                                <button title="AI Enrich" onClick={() => handleEnrichDescription(item)} className="w-7 h-7 rounded-[3px] flex items-center justify-center text-slate-500 hover:text-amber-400 transition-all hover:bg-slate-700 active:scale-90">
                                    {loadingAi === item.id ? <div className="animate-spin h-3 w-3 border-2 border-amber-500 rounded-full border-t-transparent"></div> : <Icons.AiEnrich />}
                                </button>
                                <button title="Elimina" onClick={() => deleteItem(item.id)} className="w-7 h-7 rounded-[3px] flex items-center justify-center text-slate-600 hover:text-red-500 transition-all hover:bg-slate-700 active:scale-90"><Icons.Trash /></button>
                            </div>
                        </div>

                        {((item.notes && item.notes.trim().length > 0) || (item.notesList && item.notesList.length > 0)) && (
                            <div className="bg-slate-950 p-3 border-b border-slate-700/50 animate-in slide-in-from-top duration-200 pl-16">
                                <div className="space-y-2">
                                    {item.notes && item.notes.trim().length > 0 && (
                                        <div className="flex gap-3">
                                            <div className="flex-1">
                                                <div className="text-[9px] font-black uppercase text-slate-500 mb-1">Nota Voce (Generale)</div>
                                                <AutoResizeTextarea 
                                                    value={item.notes || ''} 
                                                    onChange={e => updateItem(item.id, { notes: e.target.value })} 
                                                    className="w-full bg-transparent border border-slate-700/50 rounded p-2 text-slate-300 text-xs focus:ring-1 focus:ring-blue-500 outline-none" 
                                                />
                                            </div>
                                        </div>
                                    )}
                                    {item.notesList && item.notesList.map((note, index) => (
                                        <div key={note.id} className="flex gap-3 items-start">
                                            <div className="flex-1 flex gap-4">
                                                <div className="flex-1">
                                                    <div className="text-[9px] font-black uppercase text-slate-500 mb-1">Nota Voce {index + 1}</div>
                                                    <AutoResizeTextarea 
                                                        value={note.content} 
                                                        onChange={e => updateItemNote(item.id, note.id, { content: e.target.value })} 
                                                        className="w-full bg-transparent border border-slate-700/50 rounded p-2 text-slate-300 text-xs focus:ring-1 focus:ring-blue-500 outline-none" 
                                                    />
                                                </div>
                                                <NoteImageUploader note={note} onUpdate={(updates) => updateItemNote(item.id, note.id, updates)} />
                                            </div>
                                            <button onClick={() => removeItemNote(item.id, note.id)} className="mt-6 text-slate-600 hover:text-red-500 transition-colors"><Icons.Trash /></button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {expandedMeasurements[item.id] && (
                          <div className="bg-slate-950 p-4 border-b border-slate-700 animate-in slide-in-from-top duration-200">
                             <div className="flex justify-between items-center mb-4">
                               <div className="flex items-center gap-2 text-white"> <Icons.Measurements /> <h4 className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Analisi Misurazioni Manuali (Override)</h4> </div>
                               <button onClick={() => addMeasurementRow(item.id)} className="px-4 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-[9px] font-black uppercase tracking-widest rounded-lg flex items-center gap-2 transition-all shadow-lg text-white"> <Icons.Plus /> Aggiungi Riga </button>
                             </div>
                             <table className="w-full text-left text-[10px]">
                               <thead className="text-slate-500 font-black uppercase tracking-tighter border-b border-slate-800">
                                 <tr><th className="p-2">Descrizione</th><th className="p-2 w-16 text-center">Parti</th><th className="p-2 w-20 text-center">Lungh.</th><th className="p-2 w-20 text-center">Largh.</th><th className="p-2 w-20 text-center">Alt.</th><th className="p-2 w-24 text-right">Totale</th><th className="p-2 w-10"></th></tr>
                               </thead>
                               <tbody>
                                 {item.measurements?.map(m => (
                                   <tr key={m.id} className="border-b border-slate-800/50 hover:bg-white/5 transition-colors">
                                     <td className="p-1"><input type="text" value={m.description} onChange={e => updateMeasurementValue(item.id, m.id, { description: e.target.value })} className="w-full bg-transparent text-slate-200 outline-none p-1" placeholder="..." /></td>
                                     <td className="p-1"><NumericInput value={m.parts || 0} onCommit={val => updateMeasurementValue(item.id, m.id, { parts: val })} className="w-full bg-transparent font-mono outline-none p-1 text-slate-300" align="center" /></td>
                                     <td className="p-1"><NumericInput value={m.length || 0} onCommit={val => updateMeasurementValue(item.id, m.id, { length: val })} className="w-full bg-transparent font-mono outline-none p-1 text-slate-300" align="center" /></td>
                                     <td className="p-1"><NumericInput value={m.width || 0} onCommit={val => updateMeasurementValue(item.id, m.id, { width: val })} className="w-full bg-transparent font-mono outline-none p-1 text-slate-300" align="center" /></td>
                                     <td className="p-1"><NumericInput value={m.height || 0} onCommit={val => updateMeasurementValue(item.id, m.id, { height: val })} className="w-full bg-transparent font-mono outline-none p-1 text-slate-300" align="center" /></td>
                                     <td className="p-2 text-right font-mono font-bold text-purple-400">{formatNumber((m.parts || 1) * (m.length || 1) * (m.width || 1) * (m.height || 1))}</td>
                                     <td className="p-1 text-center"><button onClick={() => removeMeasurementRow(item.id, m.id)} className="text-slate-600 hover:text-red-500">✕</button></td>
                                   </tr>
                                 ))}
                               </tbody>
                             </table>
                          </div>
                        )}
                        </React.Fragment>
                    );
                })}
                <div className="h-6 bg-slate-900/20 flex items-center justify-center text-[8px] text-slate-500 border-t border-slate-700"
                     onDragOver={e => e.preventDefault()}
                     onDrop={() => { if (dragState) { moveItem(dragState.itemId, chapter.id, undefined, 'end'); setDragState(null); } }}>
                    Trascina qui per inserire alla fine
                </div>
                <div className="p-4 bg-slate-950 flex gap-4 border-t border-slate-700">
                    <button onClick={() => setSearchTerm({chapterId: chapter.id, term: ''})} className="bg-blue-900/30 text-blue-400 px-5 py-2 rounded-[3px] hover:bg-blue-600 hover:text-white font-black text-[9px] uppercase tracking-widest transition-all border border-blue-600/20 flex items-center gap-2 text-white"><Icons.Search /> Prezzario</button>
                    <button onClick={() => setItems([...items, { id: crypto.randomUUID(), chapterId: chapter.id, code: "00.00", description: "Nuova Voce", uom: "cad", quantity: 0, unitPrice: 0, performedQuantity: 0, measurements: [], isNewPrice: false, notes: "", isApproved: true }])} className="bg-slate-800 text-slate-400 px-5 py-2 rounded-[3px] hover:bg-slate-700 hover:text-white font-black text-[9px] uppercase tracking-widest transition-all border border-slate-700 flex items-center gap-2 text-white"><Icons.Pencil /> Manuale</button>
                </div>
            </div>
            </div>
            </div>
            </div>
        );
      })}
    </div>
  );
};

const ConfirmModal: React.FC<{ open: boolean; title: string; message: string; onClose: () => void }> = ({ open, title, message, onClose }) => {
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[1000]">
      <div className="absolute inset-0 bg-slate-950/70" onClick={onClose}></div>
      <div className="absolute inset-0 flex items-center justify-center p-6">
        <div className="rounded-[5px] w-full max-w-[600px] overflow-hidden border border-white/10 shadow-2xl">
          <div className="bg-gradient-to-b from-[#104EB2] to-[#418FDE] text-white p-6">
            <h3 className="text-lg font-black uppercase tracking-widest">{title}</h3>
            <p className="mt-3 text-sm leading-relaxed">{message}</p>
            <div className="mt-6 flex justify-end">
              <button onClick={onClose} className="px-4 py-2 rounded-[3px] bg-white/10 hover:bg-white/20 text-white text-[10px] font-black uppercase tracking-widest border border-white/30">OK</button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

const DecisionModal: React.FC<{ open: boolean; title: string; message: string; onConfirm: () => void; onCancel: () => void; confirmText?: string; cancelText?: string; isDanger?: boolean }> = ({ open, title, message, onConfirm, onCancel, confirmText = "Conferma", cancelText = "Annulla", isDanger = false }) => {
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[1000]">
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm transition-all duration-300" onClick={onCancel}></div>
      <div className="absolute inset-0 flex items-center justify-center p-6">
        <div className="rounded-[5px] w-full max-w-[600px] overflow-hidden border border-white/20 shadow-2xl animate-in fade-in zoom-in-95 duration-200 backdrop-blur-xl bg-slate-900/30">
          <div className={`bg-gradient-to-b ${isDanger ? 'from-red-900/60 to-red-600/60' : 'from-[#104EB2]/60 to-[#418FDE]/60'} text-white p-6`}>
            <h3 className="text-lg font-black uppercase tracking-widest drop-shadow-md">{title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/90 drop-shadow-sm">{message}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={onCancel} className="px-4 py-2 rounded-[3px] bg-black/40 hover:bg-black/50 text-white text-[10px] font-black uppercase tracking-widest border border-white/20 transition-all backdrop-blur-md">{cancelText}</button>
              <button onClick={onConfirm} className={`px-4 py-2 rounded-[3px] ${isDanger ? 'bg-white/90 text-red-700 hover:bg-white' : 'bg-white/90 text-blue-700 hover:bg-white'} text-[10px] font-black uppercase tracking-widest shadow-xl transition-all backdrop-blur-md border border-white/50`}>{confirmText}</button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

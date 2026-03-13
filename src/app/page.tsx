'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Plus, Trash2, CheckCircle, Circle, ClipboardList, 
  Calendar, Pin, Image as ImageIcon, X, LogOut, 
  Edit3, Save, AlertCircle, Clock, Check, Timer
} from 'lucide-react';

// --- Types ---
interface Todo {
  id: string;
  text: string;
  completed: boolean;
  startDate: string;
  endDate: string;
  isPinned: boolean;
  image?: string;
}

const LeafShower = () => {
  const [elements, setElements] = useState<{ id: number; left: string; duration: string; delay: string; size: number }[]>([]);
  useEffect(() => {
    const newElements = Array.from({ length: 12 }).map((_, i) => ({
      id: i, left: Math.random() * 100 + '%',
      duration: 8 + Math.random() * 12 + 's',
      delay: Math.random() * 5 + 's', size: 15 + Math.random() * 20
    }));
    setElements(newElements);
  }, []);
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {elements.map((el) => (
        <div key={el.id} className="absolute top-[-10%] animate-fall text-emerald-200/30"
          style={{ left: el.left, animationDuration: el.duration, animationDelay: el.delay }}>
          <div className="rotate-45"><Clock size={el.size} opacity={0.15} /></div>
        </div>
      ))}
    </div>
  );
};

export default function Home() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<{ username: string } | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // ดึงวันที่ปัจจุบันตามเวลาไทย
  const todayStr = useMemo(() => {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(now);
  }, []);

  const [inputValue, setInputValue] = useState('');
  const [inputStartDate, setInputStartDate] = useState(todayStr);
  const [inputEndDate, setInputEndDate] = useState('');
  const [inputImage, setInputImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editImage, setEditImage] = useState<string | null>(null);
  const editFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('smooth-current-user');
    if (!savedUser) {
      router.replace('/login');
    } else {
      const user = JSON.parse(savedUser);
      setCurrentUser(user);
      const savedTodos = localStorage.getItem(`smooth-list-v4-${user.username}`);
      if (savedTodos) {
        try { setTodos(JSON.parse(savedTodos)); } catch (e) { console.error(e); }
      }
      setIsLoaded(true);
    }
  }, [router]);

  useEffect(() => {
    if (isLoaded && currentUser) {
      localStorage.setItem(`smooth-list-v4-${currentUser.username}`, JSON.stringify(todos));
    }
  }, [todos, isLoaded, currentUser]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, mode: 'input' | 'edit') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (mode === 'input') setInputImage(reader.result as string);
        else setEditImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const getDiffDays = (dateStr: string) => {
    const target = new Date(dateStr);
    const now = new Date(todayStr);
    const diffTime = target.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getUrgencyStatus = (endDate: string) => {
    const diff = getDiffDays(endDate);
    if (diff < 0) return "overdue";
    if (diff <= 2) return "urgent";
    return "normal";
  };

  const addTodo = () => {
    if (!inputValue.trim() || !inputEndDate) {
      alert("กรุณาระบุชื่องานและวันสิ้นสุด");
      return;
    }
    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text: inputValue,
      completed: false,
      startDate: inputStartDate,
      endDate: inputEndDate,
      isPinned: false,
      image: inputImage || undefined
    };
    setTodos([newTodo, ...todos]);
    setInputValue(''); setInputStartDate(todayStr); setInputEndDate(''); setInputImage(null);
  };

  const startEditing = (todo: Todo) => {
    setEditingId(todo.id);
    setEditValue(todo.text);
    setEditStartDate(todo.startDate);
    setEditEndDate(todo.endDate);
    setEditImage(todo.image || null);
  };

  const saveEdit = (id: string) => {
    setTodos(todos.map(t => t.id === id ? { 
      ...t, text: editValue, startDate: editStartDate, endDate: editEndDate, image: editImage || undefined 
    } : t));
    setEditingId(null);
  };

  const toggleTodo = (id: string) => setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  const togglePin = (id: string) => setTodos(todos.map(t => t.id === id ? { ...t, isPinned: !t.isPinned } : t));
  const deleteTodo = (id: string) => confirm('ลบรายการนี้ใช่หรือไม่?') && setTodos(todos.filter(t => t.id !== id));

  const categorizedTodos = useMemo(() => {
    const sorted = [...todos].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
    });
    return {
      overdue: sorted.filter(t => !t.completed && getUrgencyStatus(t.endDate) === 'overdue'),
      urgent: sorted.filter(t => !t.completed && getUrgencyStatus(t.endDate) === 'urgent'),
      normal: sorted.filter(t => !t.completed && getUrgencyStatus(t.endDate) === 'normal'),
      completed: sorted.filter(t => t.completed)
    };
  }, [todos, todayStr]);

  if (!isLoaded || !currentUser) return null;

  const renderTodoItem = (todo: Todo) => {
    const diff = getDiffDays(todo.endDate);
    const status = getUrgencyStatus(todo.endDate);
    const statusLabel = diff < 0 ? `เลยกำหนด ${Math.abs(diff)} วัน` : diff === 0 ? "วันนี้เดดไลน์!" : `เหลืออีก ${diff} วัน`;
    
    const badgeColor = todo.completed ? 'bg-slate-100 text-slate-500' : 
                       status === 'overdue' ? 'bg-red-100 text-red-600' : 
                       status === 'urgent' ? 'bg-orange-100 text-orange-600' : 'bg-emerald-100 text-emerald-600';

    return (
      <li key={todo.id} className={`relative p-6 border-2 rounded-[2.5rem] bg-white transition-all shadow-sm ${todo.isPinned ? 'border-amber-200 shadow-amber-100/50' : 'border-slate-100'} ${todo.completed ? 'opacity-60 grayscale-[0.4]' : ''}`}>
        {editingId === todo.id ? (
          <div className="space-y-3">
            <div className="flex justify-between items-center"><span className="text-[10px] font-black text-emerald-700 uppercase">แก้ไขข้อมูล</span><button onClick={() => setEditingId(null)}><X size={16}/></button></div>
            <input className="w-full p-3 border-2 border-emerald-50 rounded-2xl font-bold outline-none" value={editValue} onChange={e => setEditValue(e.target.value)} />
            <div className="grid grid-cols-2 gap-2">
              <input type="date" min={todayStr} className="p-2 border rounded-xl text-xs font-bold" value={editStartDate} onChange={e => setEditStartDate(e.target.value)} />
              <input type="date" min={editStartDate || todayStr} className="p-2 border rounded-xl text-xs font-bold" value={editEndDate} onChange={e => setEditEndDate(e.target.value)} />
            </div>
            <div className="relative group">
              {editImage ? (
                <div className="relative"><img src={editImage} className="w-full h-24 object-cover rounded-2xl border" alt="preview" /><button onClick={() => setEditImage(null)} className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full"><X size={12}/></button></div>
              ) : (
                <button onClick={() => editFileRef.current?.click()} className="w-full py-3 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 flex flex-col items-center"><ImageIcon size={20}/><span className="text-[10px] font-bold">เปลี่ยนรูป</span></button>
              )}
              <input type="file" ref={editFileRef} className="hidden" onChange={(e) => handleImageUpload(e, 'edit')} accept="image/*" />
            </div>
            <button onClick={() => saveEdit(todo.id)} className="w-full bg-emerald-600 text-white py-3 rounded-2xl font-black hover:bg-emerald-500">บันทึก</button>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
              <div className="flex gap-3">
                <button onClick={() => toggleTodo(todo.id)} className="mt-1">{todo.completed ? <CheckCircle className="text-emerald-500" size={24}/> : <Circle className="text-slate-200" size={24}/>}</button>
                <h3 className={`font-bold text-lg leading-tight ${todo.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>{todo.text}</h3>
              </div>
              <div className="flex gap-1 ml-2 shrink-0">
                <button onClick={() => togglePin(todo.id)} className={todo.isPinned ? 'text-amber-500' : 'text-slate-300'}><Pin size={16} fill={todo.isPinned ? "currentColor" : "none"}/></button>
                <button onClick={() => startEditing(todo)} className="text-slate-300 hover:text-emerald-500"><Edit3 size={16}/></button>
                <button onClick={() => deleteTodo(todo.id)} className="text-slate-300 hover:text-red-500"><Trash2 size={16}/></button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-auto">
              <div className={`flex items-center gap-1 text-[10px] font-black px-2.5 py-1 rounded-lg ${badgeColor}`}><Timer size={12}/> {todo.completed ? 'เสร็จสิ้น' : statusLabel}</div>
              <div className="flex items-center gap-1 text-[10px] font-bold bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg text-slate-500">
                <Calendar size={12}/> {new Date(todo.endDate).toLocaleDateString('th-TH', {day:'numeric', month:'short', year: 'numeric'})}
              </div>
            </div>
            {todo.image && <img src={todo.image} onClick={() => setSelectedImage(todo.image!)} className="mt-4 w-full h-28 object-cover rounded-[1.5rem] cursor-pointer border border-slate-50 shadow-sm" alt="Task" />}
          </div>
        )}
      </li>
    );
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-900 to-teal-950 p-4 md:p-10 relative font-sans overflow-x-hidden">
      <LeafShower />
      
      {selectedImage && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4" onClick={() => setSelectedImage(null)}>
          <img src={selectedImage} className="max-w-full max-h-[90vh] rounded-2xl shadow-2xl" alt="Full" />
        </div>
      )}

      <div className="max-w-6xl mx-auto bg-white/95 backdrop-blur-2xl rounded-[3rem] shadow-2xl overflow-hidden z-10 relative flex flex-col min-h-[90vh]">
        <header className="bg-emerald-900 p-8 text-white flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="bg-emerald-500 p-3 rounded-2xl"><ClipboardList size={28} /></div>
            <div><h1 className="text-xl font-black">Smooth List</h1><p className="text-emerald-400 text-[10px] font-bold uppercase tracking-widest">Clean & Simple Focused</p></div>
          </div>
          <button onClick={() => { localStorage.removeItem('smooth-current-user'); router.push('/login'); }} className="p-2.5 bg-white/10 rounded-full hover:bg-red-500 transition-all"><LogOut size={18}/></button>
        </header>

        <div className="p-6 md:p-10 flex-1 overflow-y-auto custom-scrollbar">
          <section className="mb-10 bg-slate-50/50 p-6 md:p-8 rounded-[2.5rem] border-2 border-slate-100">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
              <div className="lg:col-span-5">
                <label className="block text-[10px] font-black text-emerald-800 mb-2 ml-1 uppercase">ชื่องานที่ต้องทำ</label>
                <input type="text" value={inputValue} onChange={e => setInputValue(e.target.value)} placeholder="วันนี้ทำอะไรดี..." className="w-full p-4 rounded-2xl border-none shadow-sm font-bold outline-none" />
              </div>
              <div className="lg:col-span-2">
                <label className="block text-[10px] font-black text-emerald-800 mb-2 ml-1 uppercase tracking-tighter">เริ่ม ({todayStr})</label>
                <input type="date" min={todayStr} value={inputStartDate} onChange={e => setInputStartDate(e.target.value)} className="w-full p-4 rounded-2xl border-none shadow-sm text-sm font-bold" />
              </div>
              <div className="lg:col-span-2">
                <label className="block text-[10px] font-black text-red-800 mb-2 ml-1 uppercase tracking-tighter">วันสิ้นสุด</label>
                <input type="date" min={inputStartDate || todayStr} value={inputEndDate} onChange={e => setInputEndDate(e.target.value)} className="w-full p-4 rounded-2xl border-none shadow-sm text-sm font-bold text-red-500" />
              </div>
              <div className="lg:col-span-3 flex gap-2">
                <button onClick={() => fileInputRef.current?.click()} className={`p-4 rounded-2xl shadow-sm transition-all border-2 ${inputImage ? 'bg-emerald-100 border-emerald-400 text-emerald-600' : 'bg-white border-white text-slate-300'}`}><ImageIcon size={24}/></button>
                <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => handleImageUpload(e, 'input')} accept="image/*" />
                <button onClick={addTodo} className="flex-1 bg-emerald-600 text-white p-4 rounded-2xl font-black shadow-lg hover:bg-emerald-500 flex items-center justify-center gap-2 transition-all"><Plus size={20} strokeWidth={3}/> เพิ่มงาน</button>
              </div>
            </div>
          </section>

          <div className="space-y-10">
            {categorizedTodos.overdue.length > 0 && (
              <div><h2 className="text-red-600 font-black mb-4 flex items-center gap-2 uppercase text-lg"><AlertCircle size={20}/> เลยกำหนด</h2><ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{categorizedTodos.overdue.map(renderTodoItem)}</ul></div>
            )}
            {categorizedTodos.urgent.length > 0 && (
              <div><h2 className="text-orange-500 font-black mb-4 flex items-center gap-2 uppercase text-lg"><Clock size={20}/> เร่งด่วน</h2><ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{categorizedTodos.urgent.map(renderTodoItem)}</ul></div>
            )}
            <div>
              <h2 className="text-emerald-900 font-black mb-4 flex items-center gap-2 uppercase text-lg"><ClipboardList size={20}/> รายการงาน</h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categorizedTodos.normal.map(renderTodoItem)}
                {categorizedTodos.normal.length === 0 && (
                  <div className="col-span-full py-16 text-center text-slate-300 font-bold italic border-2 border-dashed border-slate-100 rounded-[2.5rem]">ไม่มีงานค้างอยู่ในขณะนี้</div>
                )}
              </ul>
            </div>
            {categorizedTodos.completed.length > 0 && (
              <div className="pt-8 border-t border-slate-100"><h2 className="text-slate-400 font-black mb-4 flex items-center gap-2 uppercase text-lg"><Check size={20}/> สำเร็จแล้ว</h2><ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{categorizedTodos.completed.map(renderTodoItem)}</ul></div>
            )}
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes fall { 0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; } 10% { opacity: 1; } 100% { transform: translateY(110vh) rotate(360deg); opacity: 0; } }
        .animate-fall { animation: fall linear infinite; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
      `}</style>
    </main>
  );
}
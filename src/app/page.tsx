'use client';

import { useState, useEffect } from 'react';
import { Todo } from './type/todo'; 
import { Plus, Trash2, CheckCircle, Circle, ClipboardList, Calendar } from 'lucide-react';

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [inputDate, setInputDate] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('smooth-list-v3');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setTodos(parsed);
      } catch (e) { console.error(e); }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('smooth-list-v3', JSON.stringify(todos));
    }
  }, [todos, isLoaded]);

  const addTodo = () => {
    if (!inputValue.trim()) return;
    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text: inputValue,
      completed: false,
      dueDate: inputDate || undefined,
    };
    setTodos([newTodo, ...todos]);
    setInputValue('');
    setInputDate('');
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  if (!isLoaded) return null;

  return (
    <main 
      className="min-h-screen bg-cover bg-center bg-no-repeat py-12 px-4 font-sans relative"
      style={{ backgroundImage: `url('https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2560&auto=format&fit=crop')` }}
    >
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px] pointer-events-none"></div>

      {/* ขยายขนาดหน้าจอจาก max-w-md เป็น max-w-2xl (กว้างขึ้นประมาณ 2 เท่า) */}
      <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/20 relative z-10">
        
        {/* Header */}
        <div className="bg-emerald-800 p-8 text-white text-center">
          <h1 className="text-3xl font-black flex items-center justify-center gap-3">
            <ClipboardList size={32} /> Smooth List
          </h1>
          <p className="text-emerald-100 text-lg mt-2 font-medium">จัดการงานอย่างลื่นไหล</p>
        </div>

        <div className="p-8">
          {/* Input Area */}
          <div className="space-y-4 mb-10">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTodo()}
              placeholder="เพิ่มรายการที่ต้องทำ"
              className="w-full border-2 border-slate-200 rounded-2xl px-6 py-4 outline-none focus:border-emerald-600 transition-all shadow-sm bg-white text-black text-xl font-bold placeholder:text-slate-400 placeholder:font-normal"
            />
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" size={24} />
                <input
                  type="date"
                  value={inputDate}
                  onChange={(e) => setInputDate(e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-2xl pl-12 pr-4 py-3 outline-none focus:border-emerald-600 transition-all text-black font-bold text-lg cursor-pointer bg-white"
                />
              </div>
              <button 
                onClick={addTodo}
                className="bg-emerald-600 text-white px-10 rounded-2xl hover:bg-emerald-700 active:scale-95 transition-all shadow-lg shadow-emerald-200 flex items-center justify-center"
              >
                <Plus size={32} strokeWidth={3} />
              </button>
            </div>
          </div>

          {/* Todo List */}
          <ul className="space-y-5">
            {todos.map((todo) => (
              <li 
                key={todo.id} 
                className={`flex flex-col p-5 border-2 rounded-2xl transition-all shadow-md ${
                  todo.completed ? 'bg-slate-100/80 border-transparent opacity-60' : 'bg-white border-slate-100 hover:border-emerald-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div 
                    className="flex items-center gap-4 cursor-pointer flex-1" 
                    onClick={() => toggleTodo(todo.id)}
                  >
                    {todo.completed ? (
                      <CheckCircle className="text-emerald-600" size={28} />
                    ) : (
                      <Circle className="text-slate-400" size={28} />
                    )}
                    <span className={`text-xl font-black leading-tight ${todo.completed ? 'line-through text-slate-500 font-bold' : 'text-black'}`}>
                      {todo.text}
                    </span>
                  </div>
                  <button onClick={() => deleteTodo(todo.id)} className="text-slate-400 hover:text-red-600 p-2 transition-colors">
                    <Trash2 size={24} />
                  </button>
                </div>
                
                {todo.dueDate && (
                  <div className="flex items-center gap-2 mt-3 ml-11 text-sm font-black text-emerald-800 bg-emerald-100 w-fit px-3 py-1.5 rounded-lg border border-emerald-200">
                    <Calendar size={16} strokeWidth={3} />
                    <span>{new Date(todo.dueDate).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                )}
              </li>
            ))}
          </ul>

          {todos.length === 0 && (
            <div className="text-center py-20">
              <p className="text-slate-700 text-xl font-bold italic opacity-60">ยังไม่มีรายการ... เริ่มเพิ่มงานของคุณได้เลย!</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
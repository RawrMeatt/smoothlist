'use client';

import { useState } from 'react';
import { LogIn, UserPlus, Lock, User, AlertCircle, ArrowLeft, Send } from 'lucide-react';
import { useRouter } from 'next/navigation';

// กำหนดว่าตอนนี้กำลังแสดงหน้าจอไหนอยู่
type AuthView = 'login' | 'register' | 'forgot';

export default function AuthPage() {
  const router = useRouter();
  
  // State สำหรับควบคุมหน้าจอ
  const [view, setView] = useState<AuthView>('login');
  
  // State สำหรับเก็บข้อมูลฟอร์ม
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSent, setIsSent] = useState(false); // สำหรับหน้าลืมรหัสผ่าน

  // ฟังก์ชันสำหรับสลับหน้าจอ พร้อมล้างค่าต่างๆ
  const switchView = (newView: AuthView) => {
    setView(newView);
    setError('');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setIsSent(false);
  };

  // --- Logic เข้าสู่ระบบ ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const savedUsers = localStorage.getItem('smooth-users');
    if (savedUsers) {
      const users = JSON.parse(savedUsers);
      const user = users.find((u: { username: string; password: string }) => u.username === username && u.password === password);
      
      if (user) {
        localStorage.setItem('smooth-current-user', JSON.stringify(user));
        alert('เข้าสู่ระบบสำเร็จ!');
        router.push('/');
      } else {
        setError('ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง');
      }
    } else {
      setError('ไม่พบข้อมูลผู้ใช้งาน กรุณาสมัครสมาชิก');
    }
  };

  // --- Logic สมัครสมาชิก ---
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('รหัสผ่านไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง');
      return;
    }

    const savedUsers = localStorage.getItem('smooth-users');
    const users = savedUsers ? JSON.parse(savedUsers) : [];

    const isUserExist = users.some((u: { username: string }) => u.username === username);
    if (isUserExist) {
      setError('ชื่อผู้ใช้งานนี้ถูกใช้งานแล้ว กรุณาใช้ชื่ออื่น');
      return;
    }

    const newUser = { id: crypto.randomUUID(), username, password };
    users.push(newUser);
    localStorage.setItem('smooth-users', JSON.stringify(users));
    
    alert('สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ');
    switchView('login');
  };

  // --- Logic ลืมรหัสผ่าน ---
  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const savedUsers = localStorage.getItem('smooth-users');
    const users = savedUsers ? JSON.parse(savedUsers) : [];
    
    const isUserExist = users.some((u: { username: string }) => u.username === username);

    if (!isUserExist) {
      setError('ไม่พบชื่อผู้ใช้งานนี้ในระบบ');
      return;
    }

    setIsSent(true);
  };

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
        
        {/* แสดง Error รวมของทุกหน้า */}
        {error && (
          <div className="mb-6 flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm animate-pulse">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* ==================== หน้า LOGIN ==================== */}
        {view === 'login' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-8">
              <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <LogIn className="text-indigo-600" size={32} />
              </div>
              <h1 className="text-2xl font-bold text-slate-800">เข้าสู่ระบบ</h1>
              <p className="text-slate-500 text-sm">จัดการงานของคุณแบบ Smooth</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text" required
                  value={username} onChange={(e) => setUsername(e.target.value)}
                  className="w-full border-2 border-slate-100 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-indigo-500 transition-all text-slate-700"
                  placeholder="ชื่อผู้ใช้งาน"
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="password" required
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full border-2 border-slate-100 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-indigo-500 transition-all text-slate-700"
                  placeholder="รหัสผ่าน"
                />
              </div>
              
              <div className="text-right">
                <button type="button" onClick={() => switchView('forgot')} className="text-sm text-indigo-600 hover:underline">
                  ลืมรหัสผ่าน?
                </button>
              </div>

              <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 active:scale-[0.98] transition-all shadow-lg shadow-indigo-100">
                เข้าสู่ระบบ
              </button>
            </form>

            <p className="text-center mt-8 text-slate-500 text-sm">
              ยังไม่มีบัญชี? <button onClick={() => switchView('register')} className="text-indigo-600 font-bold hover:underline">สมัครสมาชิก</button>
            </p>
          </div>
        )}

        {/* ==================== หน้า REGISTER ==================== */}
        {view === 'register' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-8">
              <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserPlus className="text-emerald-600" size={32} />
              </div>
              <h1 className="text-2xl font-bold text-slate-800">สร้างบัญชีใหม่</h1>
              <p className="text-slate-500 text-sm">เริ่มต้นจัดการชีวิตที่ง่ายขึ้น</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text" required
                  value={username} onChange={(e) => setUsername(e.target.value)}
                  className="w-full border-2 border-slate-100 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-emerald-500 transition-all text-slate-700"
                  placeholder="ตั้งชื่อผู้ใช้งาน"
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="password" required
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full border-2 border-slate-100 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-emerald-500 transition-all text-slate-700"
                  placeholder="ตั้งรหัสผ่าน"
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="password" required
                  value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full border-2 border-slate-100 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-emerald-500 transition-all text-slate-700"
                  placeholder="ยืนยันรหัสผ่านอีกครั้ง"
                />
              </div>

              <button type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 active:scale-[0.98] transition-all shadow-lg shadow-emerald-100 mt-4">
                ยืนยันการสมัคร
              </button>
            </form>

            <p className="text-center mt-8 text-slate-500 text-sm">
              มีบัญชีอยู่แล้ว? <button onClick={() => switchView('login')} className="text-emerald-600 font-bold hover:underline">เข้าสู่ระบบ</button>
            </p>
          </div>
        )}

        {/* ==================== หน้า FORGOT PASSWORD ==================== */}
        {view === 'forgot' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 text-center">
            {!isSent ? (
              <>
                <h1 className="text-2xl font-bold mb-2 text-slate-800">ลืมรหัสผ่าน?</h1>
                <p className="text-slate-500 mb-8 text-sm">ระบุชื่อผู้ใช้งานเพื่อส่งคำขอรีเซ็ต</p>

                <form onSubmit={handleForgot} className="space-y-4 text-left">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      type="text" required
                      value={username} onChange={(e) => setUsername(e.target.value)}
                      className="w-full border-2 border-slate-100 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-indigo-500 text-slate-700"
                      placeholder="ระบุชื่อผู้ใช้งานของคุณ"
                    />
                  </div>
                  <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 active:scale-95 transition-all">
                    <Send size={18} /> ส่งคำขอรีเซ็ต
                  </button>
                </form>
              </>
            ) : (
              <div className="py-4">
                <div className="text-emerald-500 mb-4 text-lg font-bold flex flex-col items-center gap-2">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
                    <Send className="text-emerald-600" size={32} />
                  </div>
                  ส่งคำขอเรียบร้อย!
                </div>
                <p className="text-slate-500 mb-8 text-sm">ผู้ดูแลระบบจะตรวจสอบคำขอรีเซ็ตรหัสผ่านของคุณ</p>
              </div>
            )}
            
            <button onClick={() => switchView('login')} className="mt-6 flex items-center justify-center gap-2 text-indigo-600 text-sm font-semibold hover:underline w-full">
              <ArrowLeft size={16} /> กลับหน้าเข้าสู่ระบบ
            </button>
          </div>
        )}

      </div>
    </main>
  );
}
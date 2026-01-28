
import React, { useState, useEffect } from 'react';
import { db } from '../db';
import { Student, ExamResult } from '../types';

const StudentPortal: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [roll, setRoll] = useState('');
  const [password, setPassword] = useState('');
  const [student, setStudent] = useState<Student | null>(null);
  const [results, setResults] = useState<ExamResult[]>([]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const data = db.get();
    const found = data.students.find(s => s.roll === roll && s.password === password);
    if (found) {
      setStudent(found);
      setResults(data.results.filter(r => r.studentRoll === roll));
      setIsLoggedIn(true);
    } else {
      alert('Invalid Roll or Password');
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="flex items-center justify-center min-h-[70vh] px-4">
        <form onSubmit={handleLogin} className="bg-white p-10 rounded-[3rem] shadow-2xl border-t-8 border-[#ED1C24] w-full max-w-md">
          <div className="text-center mb-10">
             <div className="inline-block p-6 bg-slate-50 text-[#2B3990] rounded-3xl mb-4">
              <i className="fas fa-graduation-cap text-4xl"></i>
            </div>
            <h2 className="text-3xl font-black uppercase tracking-tighter">UCHCHASH PORTAL</h2>
            <p className="text-slate-400 mt-1 font-bold text-xs tracking-widest uppercase">Student Login</p>
          </div>
          <div className="space-y-6">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Roll Number</label>
              <input
                type="text"
                className="w-full px-5 py-4 rounded-2xl border-2 border-slate-50 focus:border-[#2B3990] bg-slate-50 focus:bg-white outline-none mt-2 transition-all font-bold"
                value={roll}
                onChange={(e) => setRoll(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Access Password</label>
              <input
                type="password"
                className="w-full px-5 py-4 rounded-2xl border-2 border-slate-50 focus:border-[#2B3990] bg-slate-50 focus:bg-white outline-none mt-2 transition-all font-bold"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button className="w-full bg-[#2B3990] text-white py-5 rounded-2xl font-black text-lg hover:bg-blue-800 transition-all shadow-xl active:scale-95 uppercase tracking-widest">
              Check Results
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-12">
      <div className="bg-white p-10 md:p-16 rounded-[4rem] shadow-2xl border border-slate-50 max-w-5xl mx-auto border-t-8 border-[#2B3990]">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 pb-10 border-b-2 border-slate-50">
          <div>
            <span className="text-[10px] font-black text-[#ED1C24] uppercase tracking-[0.3em] mb-2 block">Student Access Verified</span>
            <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase">{student?.name}</h2>
            <p className="text-slate-400 font-bold tracking-widest uppercase text-sm mt-1">Roll ID: {student?.roll}</p>
          </div>
          <button onClick={() => setIsLoggedIn(false)} className="mt-6 md:mt-0 text-slate-300 hover:text-red-500 font-black uppercase text-xs tracking-widest transition-colors">
            End Session <i className="fas fa-sign-out-alt ml-1"></i>
          </button>
        </div>

        <h3 className="text-2xl font-black mb-10 flex items-center gap-4 text-slate-900 uppercase tracking-tighter">
          <span className="w-3 h-10 bg-[#ED1C24] rounded-full"></span>
          Academic Performance Summary
        </h3>

        {results.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {results.map(r => (
              <div key={r.id} className="bg-slate-50 p-8 rounded-[2.5rem] border-2 border-slate-100 hover:border-[#2B3990] transition-all group">
                <div className="flex justify-between items-start mb-6">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{r.examDate}</span>
                  {r.marks >= 40 ? (
                    <span className="bg-green-100 text-green-700 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-200">PASS</span>
                  ) : (
                    <span className="bg-red-100 text-red-700 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-200">FAIL</span>
                  )}
                </div>
                <h4 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-4 group-hover:text-[#2B3990] transition-colors">{r.subject}</h4>
                <div className="flex items-end gap-2">
                  <span className="text-5xl font-black text-slate-900 leading-none">{r.marks}</span>
                  <span className="text-xl font-black text-slate-300 mb-1">/100</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-4 border-dashed border-slate-100">
            <i className="fas fa-box-open text-6xl text-slate-200 mb-6"></i>
            <p className="text-slate-400 font-black uppercase tracking-widest text-sm">No results published for this ID.</p>
          </div>
        )}

        <div className="mt-16 bg-[#2B3990] p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
           {/* Decoration */}
           <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 translate-x-1/2"></div>
           <div className="flex items-center gap-6 relative z-10">
             <div className="bg-white/20 p-5 rounded-3xl text-white">
               <i className="fas fa-info-circle text-3xl"></i>
             </div>
             <div>
               <p className="font-bold text-lg leading-snug">
                 Found an error in your grades? Please visit the office with your physical exam sheets for rectification.
               </p>
               <p className="text-xs uppercase font-black tracking-widest mt-2 opacity-60">ADMINISTRATION BUREAU</p>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default StudentPortal;

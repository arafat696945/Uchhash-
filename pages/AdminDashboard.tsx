
import React, { useState, useEffect } from 'react';
import { db } from '../db';
import { AppState, Student, ExamResult, VoteValue, Teacher, Notice, SiteSettings } from '../types';
import { analyzeFeedback } from '../services/geminiService';

const AdminDashboard: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [data, setData] = useState<AppState>(db.get());
  const [activeTab, setActiveTab] = useState<'students' | 'results' | 'teachers' | 'settings' | 'mapping' | 'analytics'>('students');
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Form states
  const [newStudent, setNewStudent] = useState({ name: '', roll: '', password: '', referenceCode: '' });
  const [newResult, setNewResult] = useState({ roll: '', subject: '', marks: '' });
  const [newTeacher, setNewTeacher] = useState({ name: '', subject: '' });
  const [newNotice, setNewNotice] = useState({ title: '', content: '' });

  // Temporary state for editing existing entities
  const [editingCodes, setEditingCodes] = useState<Record<string, string>>({});
  const [editingTeachers, setEditingTeachers] = useState<Record<string, { name: string, subject: string }>>({});

  useEffect(() => {
    db.save(data);
  }, [data]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin99') {
      setIsAuthenticated(true);
    } else {
      alert('Invalid Admin Credentials');
    }
  };

  const updateStudentCode = (studentId: string) => {
    const code = editingCodes[studentId];
    if (code === undefined) return;
    
    setData(prev => ({
      ...prev,
      students: prev.students.map(s => s.id === studentId ? { ...s, referenceCode: code } : s)
    }));
    
    const newEditingCodes = { ...editingCodes };
    delete newEditingCodes[studentId];
    setEditingCodes(newEditingCodes);
    alert('Reference code updated.');
  };

  const updateTeacherData = (teacherId: string) => {
    const editData = editingTeachers[teacherId];
    if (!editData) return;

    setData(prev => ({
      ...prev,
      teachers: prev.teachers.map(t => t.id === teacherId ? { ...t, name: editData.name, subject: editData.subject } : t)
    }));

    const newEditingTeachers = { ...editingTeachers };
    delete newEditingTeachers[teacherId];
    setEditingTeachers(newEditingTeachers);
    alert('Teacher information updated.');
  };

  const addStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.name || !newStudent.roll) return;
    const student: Student = {
      id: Date.now().toString(),
      name: newStudent.name,
      roll: newStudent.roll,
      password: newStudent.password || 'student123',
      referenceCode: newStudent.referenceCode || undefined
    };
    setData(prev => ({ ...prev, students: [...prev.students, student] }));
    setNewStudent({ name: '', roll: '', password: '', referenceCode: '' });
  };

  const deleteStudent = (id: string, roll: string) => {
    if (!confirm(`Are you sure you want to remove student ${roll}? This will also delete their results.`)) return;
    setData(prev => ({
      ...prev,
      students: prev.students.filter(s => s.id !== id),
      results: prev.results.filter(r => r.studentRoll !== roll)
    }));
  };

  const addTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacher.name || !newTeacher.subject) return;
    const teacher: Teacher = {
      id: 't' + Date.now().toString(),
      name: newTeacher.name,
      subject: newTeacher.subject
    };
    setData(prev => ({ ...prev, teachers: [...prev.teachers, teacher] }));
    setNewTeacher({ name: '', subject: '' });
  };

  const deleteTeacher = (id: string, name: string) => {
    if (!confirm(`PERMANENTLY REMOVE ${name.toUpperCase()}? This will also wipe all feedback history for this faculty member.`)) return;
    setData(prev => ({
      ...prev,
      teachers: prev.teachers.filter(t => t.id !== id),
      votes: prev.votes.filter(v => v.teacherId !== id)
    }));
  };

  const addResult = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResult.roll || !newResult.subject || !newResult.marks) return;
    const result: ExamResult = {
      id: Date.now().toString(),
      studentRoll: newResult.roll,
      subject: newResult.subject,
      marks: parseInt(newResult.marks),
      examDate: new Date().toISOString().split('T')[0]
    };
    setData(prev => ({ ...prev, results: [...prev.results, result] }));
    setNewResult({ roll: '', subject: '', marks: '' });
  };

  const deleteResult = (id: string) => {
    if (!confirm('Remove this academic record?')) return;
    setData(prev => ({
      ...prev,
      results: prev.results.filter(r => r.id !== id)
    }));
  };

  const updateSettings = (key: keyof SiteSettings, value: string) => {
    setData(prev => ({
      ...prev,
      settings: { ...prev.settings, [key]: value }
    }));
  };

  const addNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNotice.title || !newNotice.content) return;
    const notice: Notice = {
      id: 'n' + Date.now().toString(),
      title: newNotice.title,
      content: newNotice.content,
      date: new Date().toISOString().split('T')[0]
    };
    setData(prev => ({ ...prev, notices: [notice, ...prev.notices] }));
    setNewNotice({ title: '', content: '' });
  };

  const deleteNotice = (id: string) => {
    if (!confirm('Delete this notice?')) return;
    setData(prev => ({ ...prev, notices: prev.notices.filter(n => n.id !== id) }));
  };

  const runAiAnalysis = async () => {
    setIsAnalyzing(true);
    const result = await analyzeFeedback(data.votes, data.teachers);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[70vh] px-4">
        <form onSubmit={handleLogin} className="bg-white p-10 rounded-[2.5rem] shadow-2xl border-t-8 border-[#2B3990] w-full max-w-md">
          <div className="text-center mb-10">
            <div className="inline-block p-6 bg-slate-50 text-[#2B3990] rounded-3xl mb-4 border border-slate-100">
              <i className="fas fa-user-shield text-4xl"></i>
            </div>
            <h2 className="text-3xl font-black uppercase tracking-tighter">UCHCHASH ADMIN</h2>
            <p className="text-slate-400 mt-1 font-bold text-xs tracking-widest">SECURE ACCESS</p>
          </div>
          <div className="space-y-6">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full px-5 py-4 rounded-2xl border-2 border-slate-50 focus:border-[#2B3990] bg-slate-50 focus:bg-white outline-none mt-2 transition-all font-bold"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
            </div>
            <button className="w-full bg-[#2B3990] text-white py-5 rounded-2xl font-black text-lg hover:bg-blue-800 transition-all shadow-xl active:scale-95 uppercase tracking-widest">
              Unlock Terminal
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-12">
      <div className="flex flex-col lg:flex-row gap-10">
        {/* Sidebar Nav */}
        <div className="lg:w-72 space-y-3 shrink-0">
          <div className="p-6 mb-6 bg-[#2B3990] text-white rounded-3xl shadow-lg border-b-8 border-[#ED1C24]">
             <h3 className="text-xs font-black uppercase tracking-[0.2em] opacity-80 mb-1">System</h3>
             <div className="text-xl font-black uppercase tracking-tighter">MANAGER</div>
          </div>
          
          <button onClick={() => setActiveTab('students')} className={`w-full text-left px-6 py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-all ${activeTab === 'students' ? 'bg-[#2B3990] text-white shadow-xl translate-x-2' : 'hover:bg-slate-100 text-slate-500'}`}>
            <i className="fas fa-user-graduate mr-3 opacity-60"></i> Students
          </button>
          <button onClick={() => setActiveTab('results')} className={`w-full text-left px-6 py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-all ${activeTab === 'results' ? 'bg-[#2B3990] text-white shadow-xl translate-x-2' : 'hover:bg-slate-100 text-slate-500'}`}>
            <i className="fas fa-file-invoice mr-3 opacity-60"></i> Results
          </button>
          <button onClick={() => setActiveTab('teachers')} className={`w-full text-left px-6 py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-all ${activeTab === 'teachers' ? 'bg-[#2B3990] text-white shadow-xl translate-x-2' : 'hover:bg-slate-100 text-slate-500'}`}>
            <i className="fas fa-chalkboard-teacher mr-3 opacity-60"></i> Teachers
          </button>
          <button onClick={() => setActiveTab('settings')} className={`w-full text-left px-6 py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-all ${activeTab === 'settings' ? 'bg-[#2B3990] text-white shadow-xl translate-x-2' : 'hover:bg-slate-100 text-slate-500'}`}>
            <i className="fas fa-cog mr-3 opacity-60"></i> Site Settings
          </button>
          <button onClick={() => setActiveTab('mapping')} className={`w-full text-left px-6 py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-all ${activeTab === 'mapping' ? 'bg-[#2B3990] text-white shadow-xl translate-x-2' : 'hover:bg-slate-100 text-slate-500'}`}>
            <i className="fas fa-key mr-3 opacity-60"></i> Mapping
          </button>
          <button onClick={() => setActiveTab('analytics')} className={`w-full text-left px-6 py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-all ${activeTab === 'analytics' ? 'bg-[#2B3990] text-white shadow-xl translate-x-2' : 'hover:bg-slate-100 text-slate-500'}`}>
            <i className="fas fa-chart-bar mr-3 opacity-60"></i> Analytics
          </button>
          
          <div className="pt-10 border-t border-slate-100 mt-10 space-y-2">
             <button onClick={() => setIsAuthenticated(false)} className="w-full text-left px-6 py-4 rounded-2xl font-bold text-slate-400 hover:text-slate-900 transition-colors">
              <i className="fas fa-power-off mr-3"></i> Logout
            </button>
             <button onClick={() => db.reset()} className="w-full text-left px-6 py-4 rounded-2xl font-bold text-red-300 hover:bg-red-50 hover:text-red-600 transition-colors">
              <i className="fas fa-trash-alt mr-3"></i> Wipe Data
            </button>
          </div>
        </div>

        {/* Main Workspace */}
        <div className="flex-grow bg-white p-8 md:p-12 rounded-[3rem] shadow-2xl border border-slate-50 min-h-[700px]">
          {activeTab === 'students' && (
            <div className="animate-fadeIn">
              <div className="flex justify-between items-end mb-12">
                <div>
                  <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase mb-2">Registry</h2>
                  <div className="w-20 h-2 bg-[#ED1C24] rounded-full"></div>
                </div>
              </div>
              
              <div className="bg-slate-50 p-8 rounded-3xl mb-12 border-2 border-slate-100">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">New Enrollment</h3>
                <form onSubmit={addStudent} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                  <input type="text" placeholder="FULL NAME" className="bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm" value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} />
                  <input type="text" placeholder="ROLL NO" className="bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm" value={newStudent.roll} onChange={e => setNewStudent({...newStudent, roll: e.target.value})} />
                  <input type="password" placeholder="PASSWORD" className="bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm" value={newStudent.password} onChange={e => setNewStudent({...newStudent, password: e.target.value})} />
                  <input type="text" placeholder="REF CODE" className="bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm" value={newStudent.referenceCode} onChange={e => setNewStudent({...newStudent, referenceCode: e.target.value})} />
                  <button className="bg-[#ED1C24] text-white px-4 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-red-700 transition-colors shadow-lg lg:col-span-1 md:col-span-2">
                    ENROLL
                  </button>
                </form>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-slate-50 shadow-sm">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="py-6 px-6 font-black text-slate-400 text-[10px] uppercase tracking-widest">Roll</th>
                      <th className="py-6 px-6 font-black text-slate-400 text-[10px] uppercase tracking-widest">Student Identity</th>
                      <th className="py-6 px-6 font-black text-slate-400 text-[10px] uppercase tracking-widest">Code</th>
                      <th className="py-6 px-6 font-black text-slate-400 text-[10px] uppercase tracking-widest text-right">Ops</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.students.map(s => (
                      <tr key={s.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors group">
                        <td className="py-6 px-6 font-black text-[#2B3990]">{s.roll}</td>
                        <td className="py-6 px-6">
                          <div className="font-bold text-slate-800">{s.name}</div>
                        </td>
                        <td className="py-6 px-6">
                          <input 
                            type="text" 
                            className="font-mono bg-white border-2 border-slate-100 px-4 py-2 rounded-xl outline-none focus:border-[#2B3990] text-sm font-black w-24 uppercase"
                            value={editingCodes[s.id] !== undefined ? editingCodes[s.id] : (s.referenceCode || '')}
                            onChange={(e) => setEditingCodes({...editingCodes, [s.id]: e.target.value})}
                          />
                        </td>
                        <td className="py-6 px-6 text-right flex items-center justify-end gap-2">
                          <button 
                            onClick={() => updateStudentCode(s.id)}
                            disabled={editingCodes[s.id] === undefined}
                            className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${editingCodes[s.id] !== undefined ? 'bg-[#2B3990] text-white' : 'bg-slate-100 text-slate-300 cursor-not-allowed'}`}
                          >
                            Save
                          </button>
                          <button 
                            onClick={() => deleteStudent(s.id, s.roll)}
                            className="text-red-400 hover:text-[#ED1C24] transition-colors p-2"
                          >
                            <i className="fas fa-trash-alt"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                    {data.students.length === 0 && (
                      <tr><td colSpan={4} className="py-12 text-center text-slate-400 italic">No students enrolled yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'results' && (
            <div className="animate-fadeIn">
              <div className="mb-12">
                <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase mb-2">Academic</h2>
                <div className="w-20 h-2 bg-[#2B3990] rounded-full"></div>
              </div>

              <div className="bg-slate-50 p-8 rounded-3xl mb-12 border-2 border-slate-100">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Post Grades</h3>
                <form onSubmit={addResult} className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <input type="text" placeholder="ROLL" className="bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm" value={newResult.roll} onChange={e => setNewResult({...newResult, roll: e.target.value})} />
                  <input type="text" placeholder="SUBJECT" className="bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm" value={newResult.subject} onChange={e => setNewResult({...newResult, subject: e.target.value})} />
                  <input type="number" placeholder="MARKS" className="bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm" value={newResult.marks} onChange={e => setNewResult({...newResult, marks: e.target.value})} />
                  <button className="bg-[#2B3990] text-white px-4 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-blue-800 transition-colors shadow-lg">
                    SAVE
                  </button>
                </form>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-slate-50 shadow-sm">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 text-left border-b border-slate-100">
                      <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Identity</th>
                      <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Subject</th>
                      <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Score</th>
                      <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Ops</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.results.map(r => (
                      <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                        <td className="p-6 font-black text-slate-700">Roll: {r.studentRoll}</td>
                        <td className="p-6 font-bold uppercase text-xs tracking-widest text-slate-500">{r.subject}</td>
                        <td className="p-6">
                           <span className={`text-2xl font-black ${r.marks >= 80 ? 'text-green-600' : 'text-[#2B3990]'}`}>
                             {r.marks}
                           </span>
                           <span className="text-[10px] font-bold text-slate-300 ml-1">/100</span>
                        </td>
                        <td className="p-6 text-right">
                          <button onClick={() => deleteResult(r.id)} className="text-red-300 hover:text-[#ED1C24] transition-colors p-2">
                             <i className="fas fa-times-circle"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                    {data.results.length === 0 && (
                      <tr><td colSpan={4} className="py-12 text-center text-slate-400 italic">No academic records available.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'teachers' && (
            <div className="animate-fadeIn">
              <div className="mb-12">
                <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase mb-2">Faculty</h2>
                <div className="w-20 h-2 bg-[#ED1C24] rounded-full"></div>
              </div>

              <div className="bg-slate-50 p-8 rounded-3xl mb-12 border-2 border-slate-100">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Recruit Teacher</h3>
                <form onSubmit={addTeacher} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <input type="text" placeholder="TEACHER NAME" className="bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm" value={newTeacher.name} onChange={e => setNewTeacher({...newTeacher, name: e.target.value})} />
                  <input type="text" placeholder="SUBJECT" className="bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm" value={newTeacher.subject} onChange={e => setNewTeacher({...newTeacher, subject: e.target.value})} />
                  <button className="bg-[#2B3990] text-white px-4 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-blue-800 transition-colors shadow-lg">
                    ADD TEACHER
                  </button>
                </form>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-slate-50 shadow-sm">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 text-left border-b border-slate-100">
                      <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Name</th>
                      <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Subject</th>
                      <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Management</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.teachers.map(t => {
                      const isEditing = editingTeachers[t.id] !== undefined;
                      const currentEdit = editingTeachers[t.id] || { name: t.name, subject: t.subject };

                      return (
                        <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors group">
                          <td className="p-6">
                            <input 
                              type="text" 
                              className={`bg-transparent border-b-2 font-black transition-all outline-none ${isEditing ? 'border-[#2B3990] text-[#2B3990]' : 'border-transparent text-slate-900'}`}
                              value={currentEdit.name}
                              onChange={(e) => setEditingTeachers({...editingTeachers, [t.id]: { ...currentEdit, name: e.target.value }})}
                              onFocus={() => !isEditing && setEditingTeachers({...editingTeachers, [t.id]: { name: t.name, subject: t.subject }})}
                            />
                          </td>
                          <td className="p-6">
                            <input 
                              type="text" 
                              className={`bg-transparent border-b-2 font-bold uppercase text-xs tracking-widest transition-all outline-none ${isEditing ? 'border-[#2B3990] text-[#2B3990]' : 'border-transparent text-slate-500'}`}
                              value={currentEdit.subject}
                              onChange={(e) => setEditingTeachers({...editingTeachers, [t.id]: { ...currentEdit, subject: e.target.value }})}
                              onFocus={() => !isEditing && setEditingTeachers({...editingTeachers, [t.id]: { name: t.name, subject: t.subject }})}
                            />
                          </td>
                          <td className="p-6 text-right space-x-2">
                            {isEditing && (
                              <button 
                                onClick={() => updateTeacherData(t.id)} 
                                className="bg-green-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-green-700 transition-colors"
                              >
                                Save
                              </button>
                            )}
                            <button 
                              onClick={() => deleteTeacher(t.id, t.name)} 
                              className="bg-[#ED1C24] text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-800 transition-all shadow-md"
                            >
                              <i className="fas fa-user-minus mr-2"></i> Remove
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {data.teachers.length === 0 && (
                      <tr><td colSpan={3} className="py-20 text-center text-slate-400 italic">No faculty members found. Use the recruitment form above to add teachers.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="animate-fadeIn space-y-12">
              <div className="mb-8">
                <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase mb-2">Site Content</h2>
                <div className="w-20 h-2 bg-[#2B3990] rounded-full"></div>
              </div>

              {/* General Settings */}
              <div className="bg-slate-50 p-8 rounded-3xl border-2 border-slate-100">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                  <i className="fas fa-home"></i> Hero & About Section
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500">Hero Title</label>
                    <input 
                      type="text" 
                      className="w-full bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm"
                      value={data.settings.heroTitle}
                      onChange={(e) => updateSettings('heroTitle', e.target.value)}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500">Established Year</label>
                    <input 
                      type="text" 
                      className="w-full bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm"
                      value={data.settings.establishedYear}
                      onChange={(e) => updateSettings('establishedYear', e.target.value)}
                    />
                  </div>
                  <div className="space-y-4 md:col-span-2">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500">Hero Subtitle</label>
                    <textarea 
                      className="w-full bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm h-24"
                      value={data.settings.heroSubtitle}
                      onChange={(e) => updateSettings('heroSubtitle', e.target.value)}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500">About Title</label>
                    <input 
                      type="text" 
                      className="w-full bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm"
                      value={data.settings.aboutTitle}
                      onChange={(e) => updateSettings('aboutTitle', e.target.value)}
                    />
                  </div>
                  <div className="space-y-4 md:col-span-2">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500">About Content</label>
                    <textarea 
                      className="w-full bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm h-40"
                      value={data.settings.aboutContent}
                      onChange={(e) => updateSettings('aboutContent', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Contact Settings */}
              <div className="bg-slate-50 p-8 rounded-3xl border-2 border-slate-100">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                  <i className="fas fa-map-marker-alt"></i> Contact & Support
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500">Main Campus Address</label>
                    <input 
                      type="text" 
                      className="w-full bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm"
                      value={data.settings.mainCampusAddress}
                      onChange={(e) => updateSettings('mainCampusAddress', e.target.value)}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500">Call Support Phone</label>
                    <input 
                      type="text" 
                      className="w-full bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm"
                      value={data.settings.callSupportPhone}
                      onChange={(e) => updateSettings('callSupportPhone', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Notices Management */}
              <div className="bg-slate-50 p-8 rounded-3xl border-2 border-slate-100">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                  <i className="fas fa-bullhorn"></i> Live Notices
                </h3>
                <form onSubmit={addNotice} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                  <input type="text" placeholder="NOTICE TITLE" className="bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm" value={newNotice.title} onChange={e => setNewNotice({...newNotice, title: e.target.value})} />
                  <input type="text" placeholder="CONTENT" className="bg-white border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-[#2B3990] font-bold text-sm" value={newNotice.content} onChange={e => setNewNotice({...newNotice, content: e.target.value})} />
                  <button className="bg-[#ED1C24] text-white px-4 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-red-700 transition-colors shadow-lg">
                    POST NOTICE
                  </button>
                </form>

                <div className="space-y-4">
                  {data.notices.map(notice => (
                    <div key={notice.id} className="bg-white p-6 rounded-2xl border border-slate-100 flex justify-between items-center group">
                      <div>
                        <div className="text-[10px] font-black text-[#ED1C24] uppercase mb-1">{notice.date}</div>
                        <h4 className="font-bold text-slate-800">{notice.title}</h4>
                        <p className="text-sm text-slate-500">{notice.content}</p>
                      </div>
                      <button onClick={() => deleteNotice(notice.id)} className="text-slate-300 hover:text-red-500 transition-colors p-2">
                        <i className="fas fa-trash-alt"></i>
                      </button>
                    </div>
                  ))}
                  {data.notices.length === 0 && <p className="text-center text-slate-400 italic py-4">No active notices.</p>}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'mapping' && (
            <div className="animate-fadeIn">
              <div className="bg-[#ED1C24] p-8 rounded-[2.5rem] mb-12 shadow-2xl shadow-red-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative z-10 flex items-start gap-6">
                  <div className="bg-white/20 p-4 rounded-3xl text-white">
                     <i className="fas fa-fingerprint text-3xl"></i>
                  </div>
                  <div className="text-white">
                    <h3 className="font-black text-2xl uppercase tracking-tighter mb-2">Secure Mapping Terminal</h3>
                    <p className="opacity-90 font-medium leading-relaxed max-w-2xl">
                      This private ledger connects human identities to anonymous voting codes. Accessing this information outside of critical audits is strictly prohibited.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {data.students.filter(s => s.referenceCode).map(s => (
                  <div key={s.id} className="bg-white p-8 rounded-[2rem] border-2 border-slate-50 shadow-sm hover:shadow-xl hover:border-[#2B3990] transition-all group">
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-[#2B3990] font-black group-hover:bg-[#2B3990] group-hover:text-white transition-all">
                        {s.roll}
                      </div>
                      <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Audited</div>
                    </div>
                    
                    <div className="font-black text-slate-900 text-lg uppercase tracking-tight">{s.name}</div>
                    
                    <div className="w-full my-6 border-t-2 border-dashed border-slate-100"></div>
                    
                    <div className="text-[10px] font-black text-[#ED1C24] uppercase tracking-widest mb-3">SECURE KEY</div>
                    <div className="font-mono text-[#2B3990] bg-blue-50/50 px-6 py-4 rounded-2xl border-2 border-blue-50 text-2xl font-black text-center shadow-inner tracking-widest">
                      {s.referenceCode}
                    </div>
                  </div>
                ))}
                {data.students.filter(s => s.referenceCode).length === 0 && (
                   <div className="col-span-full text-center py-20 text-slate-400 italic">
                     No reference codes assigned yet. Head to 'Students' tab to input codes.
                   </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="animate-fadeIn">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-6">
                <div>
                  <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase mb-2">Performance</h2>
                  <div className="w-20 h-2 bg-[#ED1C24] rounded-full"></div>
                </div>
                <button 
                  onClick={runAiAnalysis}
                  disabled={isAnalyzing}
                  className="bg-[#2B3990] text-white px-10 py-5 rounded-[2rem] font-black flex items-center gap-4 hover:bg-blue-900 disabled:opacity-50 transition-all shadow-2xl active:scale-95 uppercase text-xs tracking-[0.2em]"
                >
                  {isAnalyzing ? <i className="fas fa-sync fa-spin"></i> : <i className="fas fa-brain"></i>}
                  Principal AI Report
                </button>
              </div>

              {aiAnalysis && (
                <div className="bg-slate-950 p-10 rounded-[3rem] mb-16 shadow-2xl relative border-l-[12px] border-[#ED1C24]">
                  <h3 className="text-[#ED1C24] font-black uppercase tracking-[0.3em] text-xs mb-6 flex items-center gap-3">
                    <i className="fas fa-robot"></i> AI ANALYSIS COMPLETE
                  </h3>
                  <p className="text-white leading-relaxed italic text-xl font-medium">"{aiAnalysis}"</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {data.teachers.map(t => {
                  const tVotes = data.votes.filter(v => v.teacherId === t.id);
                  const good = tVotes.filter(v => v.value === VoteValue.GOOD).length;
                  const avg = tVotes.filter(v => v.value === VoteValue.AVERAGE).length;
                  const bad = tVotes.filter(v => v.value === VoteValue.BAD).length;
                  const total = tVotes.length;

                  return (
                    <div key={t.id} className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-50 hover:shadow-2xl transition-all border-b-8 border-[#2B3990]">
                      <div className="flex items-center gap-6 mb-10">
                        <div className="w-20 h-20 bg-slate-50 text-[#2B3990] rounded-[2rem] flex items-center justify-center text-3xl font-black border-2 border-slate-100">
                          {t.name[0]}
                        </div>
                        <div>
                          <h4 className="font-black text-2xl text-slate-900 tracking-tighter leading-tight uppercase">{t.name}</h4>
                          <p className="text-xs text-[#ED1C24] font-black uppercase tracking-widest mt-1">{t.subject}</p>
                        </div>
                      </div>

                      <div className="space-y-8">
                        <div className="space-y-3">
                          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                            <span className="text-green-600">EXCELLENT</span>
                            <span className="text-slate-400">{good}</span>
                          </div>
                          <div className="w-full bg-slate-50 h-3 rounded-full overflow-hidden border border-slate-100">
                            <div className="bg-green-500 h-full rounded-full transition-all duration-1000" style={{ width: `${total ? (good/total)*100 : 0}%` }}></div>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                            <span className="text-yellow-500">SATISFACTORY</span>
                            <span className="text-slate-400">{avg}</span>
                          </div>
                          <div className="w-full bg-slate-50 h-3 rounded-full overflow-hidden border border-slate-100">
                            <div className="bg-yellow-400 h-full rounded-full transition-all duration-1000" style={{ width: `${total ? (avg/total)*100 : 0}%` }}></div>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                            <span className="text-[#ED1C24]">IMPROVABLE</span>
                            <span className="text-slate-400">{bad}</span>
                          </div>
                          <div className="w-full bg-slate-50 h-3 rounded-full overflow-hidden border border-slate-100">
                            <div className="bg-[#ED1C24] h-full rounded-full transition-all duration-1000" style={{ width: `${total ? (bad/total)*100 : 0}%` }}></div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-12 pt-8 border-t border-slate-50 text-center">
                        <span className="bg-[#2B3990] text-white px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-md">
                          {total} STUDENT VOICES
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

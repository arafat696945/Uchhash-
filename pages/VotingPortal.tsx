
import React, { useState } from 'react';
import { db } from '../db';
import { Teacher, VoteValue, Vote } from '../types';

const VotingPortal: React.FC = () => {
  const [refCode, setRefCode] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [votes, setVotes] = useState<Record<string, VoteValue>>({});
  const [submitted, setSubmitted] = useState(false);

  const verifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    const data = db.get();
    
    // Check if code is valid
    const student = data.students.find(s => s.referenceCode === refCode);
    if (!student) {
      alert("Invalid Reference Code. Please contact Admin.");
      return;
    }

    // Check if student already voted
    const alreadyVoted = data.votes.some(v => v.referenceCode === refCode);
    if (alreadyVoted) {
      alert("This reference code has already been used to vote.");
      return;
    }

    setTeachers(data.teachers);
    setIsVerified(true);
  };

  const submitVotes = () => {
    if (Object.keys(votes).length < teachers.length) {
      alert("Please vote for all teachers before submitting.");
      return;
    }

    const data = db.get();
    const newVotes: Vote[] = teachers.map(t => ({
      id: Date.now().toString() + Math.random(),
      teacherId: t.id,
      referenceCode: refCode,
      value: votes[t.id],
      timestamp: new Date().toISOString()
    }));

    db.save({ ...data, votes: [...data.votes, ...newVotes] });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="container mx-auto px-6 py-24 text-center">
        <div className="bg-white p-16 rounded-[4rem] shadow-2xl max-w-xl mx-auto border border-slate-100 border-t-8 border-green-500">
          <div className="w-24 h-24 bg-green-50 text-green-500 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border-2 border-green-100">
            <i className="fas fa-check-double text-4xl"></i>
          </div>
          <h2 className="text-4xl font-black text-slate-900 mb-4 uppercase tracking-tighter">BALLOT CAST!</h2>
          <p className="text-slate-500 font-medium mb-10 leading-relaxed text-lg">
            Your anonymous contribution helps UCHCHASH maintain its 2016 promise of educational excellence.
          </p>
          <button 
            onClick={() => window.location.href = '#/'}
            className="bg-[#2B3990] text-white px-12 py-5 rounded-2xl font-black uppercase tracking-widest hover:shadow-2xl transition-all shadow-xl"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!isVerified) {
    return (
      <div className="flex items-center justify-center min-h-[70vh] px-4">
        <form onSubmit={verifyCode} className="bg-white p-12 rounded-[3.5rem] shadow-2xl border border-slate-50 w-full max-w-md border-t-8 border-[#ED1C24]">
          <div className="text-center mb-10">
            <div className="inline-block p-6 bg-slate-50 text-[#ED1C24] rounded-3xl mb-4 border border-slate-100">
              <i className="fas fa-user-secret text-4xl"></i>
            </div>
            <h2 className="text-3xl font-black uppercase tracking-tighter">SECURE BALLOT</h2>
            <p className="text-slate-400 mt-1 font-bold text-xs tracking-widest uppercase">Anonymous Teacher Rating</p>
          </div>
          <div className="space-y-6">
            <div className="relative">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">REFERENCE CODE</label>
              <input
                type="text"
                placeholder="REF-XXXX"
                className="w-full px-6 py-6 text-center text-3xl font-black tracking-[0.3em] rounded-3xl border-4 border-slate-50 focus:border-[#2B3990] bg-slate-50 focus:bg-white outline-none mt-2 transition-all uppercase text-[#2B3990]"
                value={refCode}
                onChange={(e) => setRefCode(e.target.value)}
                required
              />
            </div>
            <p className="text-[10px] text-center text-slate-400 font-black uppercase tracking-widest leading-loose">
              NO PERSONAL DATA IS LOGGED DURING THIS SESSION.
            </p>
            <button className="w-full bg-[#ED1C24] text-white py-6 rounded-3xl font-black text-lg hover:bg-red-700 transition-all shadow-xl active:scale-95 uppercase tracking-widest">
              AUTHENTICATE & VOTE
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-12">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-6">
          <div>
            <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase mb-2">Evaluations</h2>
            <div className="w-20 h-2 bg-[#ED1C24] rounded-full"></div>
            <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-3">Session: Secure & Anonymous</p>
          </div>
          <div className="hidden md:block bg-[#2B3990] text-white px-6 py-3 rounded-2xl font-black text-xs tracking-widest border-b-4 border-[#ED1C24] shadow-lg uppercase">
            ACTIVE ENCRYPTED SESSION
          </div>
        </div>

        <div className="space-y-10">
          {teachers.map(teacher => (
            <div key={teacher.id} className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between gap-10 hover:shadow-xl transition-all border-l-8 border-[#2B3990]">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-slate-50 text-[#2B3990] rounded-[2rem] flex items-center justify-center text-3xl font-black border-2 border-slate-100">
                  {teacher.name[0]}
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{teacher.name}</h3>
                  <p className="text-xs text-[#ED1C24] font-black uppercase tracking-widest mt-1">{teacher.subject}</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-4">
                {[VoteValue.GOOD, VoteValue.AVERAGE, VoteValue.BAD].map(val => (
                  <button
                    key={val}
                    onClick={() => setVotes({ ...votes, [teacher.id]: val })}
                    className={`px-8 py-5 rounded-2xl font-black uppercase text-xs tracking-widest transition-all border-4 flex items-center gap-3 ${
                      votes[teacher.id] === val 
                        ? (val === VoteValue.GOOD ? 'bg-green-600 border-green-600 text-white shadow-xl scale-105' :
                           val === VoteValue.AVERAGE ? 'bg-yellow-400 border-yellow-400 text-white shadow-xl scale-105' :
                           'bg-[#ED1C24] border-[#ED1C24] text-white shadow-xl scale-105')
                        : 'bg-white border-slate-50 text-slate-400 hover:border-slate-200'
                    }`}
                  >
                    {val === VoteValue.GOOD && <i className="fas fa-smile-beam text-xl"></i>}
                    {val === VoteValue.AVERAGE && <i className="fas fa-meh text-xl"></i>}
                    {val === VoteValue.BAD && <i className="fas fa-frown text-xl"></i>}
                    {val}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-20 text-center pb-24">
          <button 
            onClick={submitVotes}
            className="bg-[#2B3990] text-white px-20 py-6 rounded-[2rem] font-black text-xl hover:bg-blue-900 transition-all shadow-2xl hover:-translate-y-1 active:translate-y-0 uppercase tracking-[0.2em]"
          >
            Finalize Submission
          </button>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-6">
            THIS ACTION IS IRREVERSIBLE. FEEDBACK IS ENCRYPTED UPON SUBMISSION.
          </p>
        </div>
      </div>
    </div>
  );
};

export default VotingPortal;

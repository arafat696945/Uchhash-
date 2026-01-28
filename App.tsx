
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import Landing from './pages/Landing';
import AdminDashboard from './pages/AdminDashboard';
import StudentPortal from './pages/StudentPortal';
import VotingPortal from './pages/VotingPortal';
import { db } from './db';

const LogoIcon = () => (
  <svg viewBox="0 0 100 100" className="w-10 h-10 inline-block mr-2" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Sun */}
    <circle cx="50" cy="30" r="12" fill="#ED1C24" />
    <path d="M50 10V18M50 42V50M30 30H38M62 30H70M36 16L41 21M59 39L64 44M36 44L41 39M59 21L64 16" stroke="#ED1C24" strokeWidth="2" strokeLinecap="round" />
    {/* Arch */}
    <path d="M10 70C10 40 90 40 90 70" stroke="#2B3990" strokeWidth="6" fill="none" />
    {/* Book */}
    <path d="M35 55C42 55 50 60 50 60C50 60 58 55 65 55V75C58 75 50 80 50 80C50 80 42 75 35 75V55Z" fill="#2B3990" />
    <path d="M50 60V80" stroke="white" strokeWidth="1" />
  </svg>
);

const Header = () => {
  return (
    <header className="bg-[#2B3990] text-white shadow-lg sticky top-0 z-50 border-b-4 border-[#ED1C24]">
      <nav className="container mx-auto px-6 py-3 flex flex-wrap justify-between items-center">
        <Link to="/" className="text-2xl font-black tracking-tighter flex items-center">
          <LogoIcon />
          <span>UCHCHASH</span>
        </Link>
        <div className="flex gap-4 md:gap-8 mt-4 md:mt-0 overflow-x-auto pb-2 md:pb-0 items-center uppercase text-sm font-bold tracking-widest">
          <Link to="/" className="hover:text-red-400 transition-colors whitespace-nowrap">Home</Link>
          <Link to="/voting" className="hover:text-red-400 transition-colors whitespace-nowrap">Vote Teachers</Link>
          <Link to="/student" className="hover:text-red-400 transition-colors whitespace-nowrap">Student Results</Link>
          <Link to="/admin" className="bg-[#ED1C24] text-white px-5 py-2 rounded-lg font-black hover:bg-red-700 transition-all whitespace-nowrap shadow-md">Admin Portal</Link>
        </div>
      </nav>
    </header>
  );
};

const Footer = () => (
  <footer className="bg-slate-950 text-slate-400 py-12 border-t-8 border-[#2B3990]">
    <div className="container mx-auto px-6 text-center">
      <div className="flex justify-center mb-6">
        <LogoIcon />
      </div>
      <p className="text-white text-2xl font-black tracking-widest mb-2 uppercase">UCHCHASH</p>
      <p className="text-sm font-medium">Established in 2016 | Premium Coaching Excellence</p>
      <div className="flex justify-center gap-8 mt-8">
        <a href="#" className="text-slate-500 hover:text-[#ED1C24] text-xl transition-colors"><i className="fab fa-facebook"></i></a>
        <a href="#" className="text-slate-500 hover:text-[#ED1C24] text-xl transition-colors"><i className="fab fa-youtube"></i></a>
        <a href="#" className="text-slate-500 hover:text-[#ED1C24] text-xl transition-colors"><i className="fab fa-instagram"></i></a>
      </div>
      <div className="mt-10 pt-8 border-t border-slate-900 text-[10px] uppercase tracking-[0.2em]">
        &copy; {new Date().getFullYear()} UCHCHASH COACHING CENTER. BRINGING LIGHT TO KNOWLEDGE.
      </div>
    </div>
  </footer>
);

const App: React.FC = () => {
  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col selection:bg-[#ED1C24] selection:text-white">
        <Header />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/admin/*" element={<AdminDashboard />} />
            <Route path="/student" element={<StudentPortal />} />
            <Route path="/voting" element={<VotingPortal />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </HashRouter>
  );
};

export default App;

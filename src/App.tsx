import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import QuizApp from './pages/QuizApp';
import AdminDashboard from './pages/AdminDashboard';
import { LayoutDashboard } from 'lucide-react';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      {/* Navbar for navigation between app and admin */}
      <nav style={{ position: 'absolute', top: '10px', left: '10px', zIndex: 100 }}>
        <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'white', textDecoration: 'none', background: 'rgba(255,255,255,0.1)', padding: '8px 12px', borderRadius: '8px', backdropFilter: 'blur(5px)' }}>
          <LayoutDashboard size={18} />
          <span>لوحة التحكم (Admin)</span>
        </Link>
      </nav>
      
      <Routes>
        <Route path="/" element={<QuizApp />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

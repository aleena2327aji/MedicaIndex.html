// src/App.js
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Papers from './components/Papers';
import Posts from './components/Posts';
import Network from './components/Network';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/papers" element={<Papers />} />
        <Route path="/posts" element={<Posts />} />
        <Route path="/network" element={<Network />} />
      </Routes>
    </Router>
  );
}

export default App;

// src/components/Login.js (Simplified)
import React, { useState } from 'react';
import axios from 'axios';

function Login() {
  const [email, password] = useState('', '');
  const handleLogin = async () => {
    const res = await axios.post('/login', { email, password });
    localStorage.setItem('token', res.data.token);
    // Redirect to dashboard
  };
  return (
    <div>
      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
      <input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" />
      <button onClick={handleLogin}>Login</button>
    </div>
  );
}

// src/components/Papers.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';

function Papers() {
  const [papers, setPapers] = useState([]);
  const [category, setCategory] = useState('');

  useEffect(() => {
    const fetchPapers = async () => {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/papers?category=${category}`, { headers: { Authorization: token } });
      setPapers(res.data);
    };
    fetchPapers();
  }, [category]);

  return (
    <div>
      <select onChange={e => setCategory(e.target.value)}>
        <option value="">All</option>
        <option value="Cardiology">Cardiology</option>
        <option value="Neurology">Neurology</option>
        {/* Add more categories */}
      </select>
      {papers.map(paper => (
        <div key={paper._id}>
          <h3>{paper.title}</h3>
          <p>{paper.author}</p>
          {paper.isPremium && <span>Premium</span>}
        </div>
      ))}
    </div>
  );
}

// Similar components for Posts (forum) and Network (user matching)
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Login from './Login.jsx';
import Dashboard from './Dashboard.jsx';
import './style.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  const login = (value) => {
    localStorage.setItem('token', value);
    setToken(value);
  };
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  return token ? <Dashboard onLogout={logout} /> : <Login onLogin={login} />;
}

createRoot(document.getElementById('root')).render(<App />);

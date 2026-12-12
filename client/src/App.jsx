import {useState} from 'react';
import{Routes,Route,Navigate,Link,useNavigate}from'react-router-dom';
import{Activity,LogOut,HeartPulse}from'lucide-react';
import api from './api';
import Dashboard from './pages/Dashboard.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
export default function App(){
    const[token,setToken]=useState(localStorage.getItem('pulse_token'));
    const navigate=useNavigate();
    function logout(){localStorage.removeItem('pulse_token');setToken(null);navigate('/login')}return <div className="app-shell"><header className="topbar"><Link to="/" className="brand"><span className="brand-icon"><HeartPulse size={20}/></span> PulseWatch</Link><div className="top-actions">{token?<><span className="live-pill"><i/> Monitoring</span><button className="ghost-btn" onClick={logout}><LogOut size={16}/> Logout</button></>:<Link className="ghost-btn" to="/login">Sign in</Link>}</div></header><Routes><Route path="/login" element={token?<Navigate to="/"/>:<Login onAuth={t=>{localStorage.setItem('pulse_token',t);setToken(t);navigate('/')}}/>}/><Route path="/register" element={token?<Navigate to="/"/>:<Register onAuth={t=>{localStorage.setItem('pulse_token',t);setToken(t);navigate('/')}}/>}/><Route path="/" element={token?<Dashboard/>:<Navigate to="/login"/>}/><Route path="*" element={<Navigate to="/"/>}/></Routes><footer>PulseWatch <span>·</span> API availability, at a glance</footer></div>}

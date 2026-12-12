import{useState}from'react';
import{Activity}from'lucide-react';
import{Link}from'react-router-dom';
import api from '../api';
export default function AuthForm({mode,onAuth}){
    const[form,setForm]=useState({name:'',email:'',password:''});
    const[error,setError]=useState('');
    const[busy,setBusy]=useState(false);
    async function submit(e){
        e.preventDefault();
        setError('');
    setBusy(true);
    try{
        const{data}=await api.post(`/auth/${mode}`,form);
        onAuth(data.token)
    }catch(err){
        setError(err.response?.data?.message||'Could not connect to API server')
    }finally{
        setBusy(false)
    }
    }return <main className="auth-wrap">
        <div className="auth-card">
            <div className="auth-logo"><Activity size={24}/></div>
            <h1>{mode==='login'?'Welcome back':'Create your account'}</h1>
            <p className="muted">{mode==='login'?'Sign in to your monitoring workspace.':'Start keeping an eye on your APIs.'}</p>
            {error&&<div className="error-box">{error}</div>}
            <form onSubmit={submit}>
                {mode==='register'&&<label>Full name<input required autoComplete="name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name"/></label>}
                <label>Email address<input required type="email" autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label>
                <label>Password<input required minLength="8" type="password" autoComplete={mode==='login'?'current-password':'new-password'} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters"/></label>
                <button className="primary-btn full" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':'Create account'}</button>
            </form>
            <p className="switch-auth">{mode==='login'?<>New here? <Link to="/register">Create an account</Link></>:<>Already registered? <Link to="/login">Sign in</Link></>}</p>
            </div>
        </main>}

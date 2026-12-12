import AuthForm from '../components/AuthForm.jsx';
export default function Register({onAuth}){
    return <AuthForm mode="register" onAuth={onAuth}/>;
}
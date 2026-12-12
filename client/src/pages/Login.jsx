import AuthForm from '../components/AuthForm.jsx';
export default function Login({onAuth}){
    return <AuthForm mode="login" onAuth={onAuth}/>;
}
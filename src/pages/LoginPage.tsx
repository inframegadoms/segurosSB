import React, { useState } from 'react';
import { login, recoverPassword } from '../services/supabaseAuth';
import type { UserProfile } from '../types';
import { EyeIcon, EyeSlashIcon } from '../components/Icons';

interface LoginPageProps {
    onLogin: (user: UserProfile) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
    const [view, setView] = useState<'login' | 'recover'>('login');
    
    // Login state
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loginError, setLoginError] = useState('');
    const [isLoginLoading, setIsLoginLoading] = useState(false);

    // Recovery state
    const [recoveryEmail, setRecoveryEmail] = useState('');
    const [recoveryMessage, setRecoveryMessage] = useState('');
    const [isRecoveryLoading, setIsRecoveryLoading] = useState(false);

    const handleLoginSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoginError('');
        setIsLoginLoading(true);

        try {
            const user = await login(email, password);
            onLogin(user);
        } catch (err) {
            if (err instanceof Error) {
                if (err.message === "ERROR_MISSING_COMPANY_ID") {
                    setLoginError("Error de datos: El usuario no tiene un 'ID de Empresa' (companyId) asignado. Por favor, contacta al administrador.");
                } else {
                    let errorMessage = 'Correo o contraseña incorrectos. Por favor, verifica tus datos. Recuerda que solo los usuarios con parentesco "TITULAR" pueden iniciar sesión.';
                    setLoginError(errorMessage);
                }
            } else {
                 setLoginError('Ocurrió un error inesperado.');
            }
            console.error(err);
        } finally {
            setIsLoginLoading(false);
        }
    };

    const handleRecoverySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setRecoveryMessage('');
        setIsRecoveryLoading(true);
        try {
            const result = await recoverPassword(recoveryEmail);
            setRecoveryMessage(result.message);
        } catch (err) {
            setRecoveryMessage('Ocurrió un error al intentar recuperar la contraseña.');
        } finally {
            setIsRecoveryLoading(false);
            setRecoveryEmail('');
        }
    };

    const renderLoginForm = () => (
        <>
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-1">Bienvenido</h2>
            <p className="text-center text-gray-500 mb-8">Ingresa a tu portal</p>
            
            {loginError && <p className="bg-red-100 text-red-700 p-3 rounded-lg text-center mb-4 text-sm">{loginError}</p>}
            
            <form onSubmit={handleLoginSubmit} className="space-y-6">
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                        Correo Electrónico
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoComplete="email"
                        className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                        placeholder="tu@correo.com"
                    />
                </div>
                <div>
                    <label htmlFor="password"  className="block text-sm font-medium text-gray-700">
                        Contraseña
                    </label>
                    <div className="mt-1 relative">
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            autoComplete="current-password"
                            className="block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                            placeholder="••••••••"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                        >
                            {showPassword ? (
                                <EyeSlashIcon className="h-5 w-5" />
                            ) : (
                                <EyeIcon className="h-5 w-5" />
                            )}
                        </button>
                    </div>
                </div>
                <div className="text-right -mt-2">
                    <button
                        type="button"
                        onClick={() => { setView('recover'); setLoginError(''); }}
                        className="text-sm text-brand-blue hover:underline focus:outline-none"
                    >
                        ¿Olvidaste tu contraseña?
                    </button>
                </div>
                <div>
                    <button
                        type="submit"
                        disabled={isLoginLoading}
                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-brand-blue hover:bg-brand-blue-light focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue-light disabled:bg-gray-400"
                    >
                        {isLoginLoading ? 'Ingresando...' : 'Ingresar'}
                    </button>
                </div>
            </form>
        </>
    );

    const renderRecoveryForm = () => (
        <>
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-1">Recuperar Contraseña</h2>
            <p className="text-center text-gray-500 mb-8">Ingresa tu correo para recibir las instrucciones.</p>
            
            {recoveryMessage && <p className="bg-green-100 text-green-800 p-3 rounded-lg text-center mb-4 text-sm">{recoveryMessage}</p>}
            
            <form onSubmit={handleRecoverySubmit} className="space-y-6">
                <div>
                    <label htmlFor="recovery-email" className="block text-sm font-medium text-gray-700">
                        Correo Electrónico
                    </label>
                    <input
                        id="recovery-email"
                        type="email"
                        value={recoveryEmail}
                        onChange={(e) => setRecoveryEmail(e.target.value)}
                        required
                        autoComplete="email"
                        className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                        placeholder="tu@correo.com"
                    />
                </div>
                
                <div>
                    <button
                        type="submit"
                        disabled={isRecoveryLoading}
                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-brand-blue hover:bg-brand-blue-light focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue-light disabled:bg-gray-400"
                    >
                        {isRecoveryLoading ? 'Enviando...' : 'Enviar Correo'}
                    </button>
                </div>
                <div className="text-center">
                    <button
                        type="button"
                        onClick={() => { setView('login'); setRecoveryMessage(''); }}
                        className="text-sm text-brand-blue hover:underline focus:outline-none"
                    >
                        Volver a Inicio de Sesión
                    </button>
                </div>
            </form>
        </>
    );

    return (
        <div className="min-h-screen bg-brand-gray flex flex-col justify-center items-center p-4">
            <div className="max-w-sm w-full">
                <div className="text-center mb-6">
                   <h1 className="text-5xl font-bold text-brand-blue-dark tracking-tight">910 Seguros</h1>
                   <div className="mt-2">
                    <p className="text-xl font-medium text-brand-blue-dark">Gastos Médicos Mayores Grupo</p>
                    <p className="text-gray-500">Portal de Beneficios</p>
                   </div>
                </div>

                <div className="bg-white shadow-2xl rounded-2xl p-8">
                    {view === 'login' ? renderLoginForm() : renderRecoveryForm()}
                </div>
                 <p className="text-center text-xs text-gray-400 mt-6">
                    © {new Date().getFullYear()} 910 Seguros. Todos los derechos reservados.
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
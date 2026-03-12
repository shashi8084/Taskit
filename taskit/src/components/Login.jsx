import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './Login.css';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [resetMode, setResetMode] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const { login, signup, signupAndLogout, loginWithGoogle, resetPassword } = useAuth();

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            setError('');
            setMessage('');
            setLoading(true);
            if (isLogin) {
                await login(email, password);
            } else {
                // Use the atomic signup-then-logout method to prevent dashboard flash
                await signupAndLogout(email, password);

                // Slight delay to ensure the success message is seen and isRegistering is respected
                setMessage('Account created successfully! Please log in to continue.');
                setIsLogin(true);
                setPassword('');
                setLoading(false);
                return;
            }
        } catch (err) {
            setError('Failed to ' + (isLogin ? 'log in' : 'create an account'));
            console.error(err);
        }

        setLoading(false);
    }

    async function handleResetPassword(e) {
        e.preventDefault();

        try {
            setMessage('');
            setError('');
            setLoading(true);
            await resetPassword(email);
            setMessage('Check your inbox for further instructions');
        } catch (err) {
            setError('Failed to reset password');
            console.error(err);
        }
        setLoading(false);
    }

    async function handleGoogleSignIn() {
        try {
            setError('');
            setMessage('');
            setLoading(true);
            await loginWithGoogle();
        } catch (err) {
            setError('Failed to log in with Google');
            console.error(err);
        }
        setLoading(false);
    }

    if (resetMode) {
        return (
            <div className="login-container">
                <div className="login-card">
                    <div className="login-header">
                        <h2>Password Reset</h2>
                        <p>Enter your email to reset your password</p>
                    </div>

                    {error && <div className="error-alert">{error}</div>}
                    {message && <div className="success-alert">{message}</div>}

                    <form onSubmit={handleResetPassword}>
                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="submit-btn" disabled={loading}>
                            Reset Password
                        </button>
                    </form>

                    <div className="login-footer">
                        <button className="link-btn" onClick={() => setResetMode(false)}>
                            Back to Login
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                    <p>{isLogin ? 'Sign in to access your tasks' : 'Start organizing your life today'}</p>
                </div>

                {error && <div className="error-alert">{error}</div>}
                {message && <div className="success-alert">{message}</div>}

                <button className="google-btn" onClick={handleGoogleSignIn} disabled={loading}>
                    <svg className="google-icon" viewBox="0 0 24 24" width="24" height="24">
                        <g transform="matrix(1, 0, 0, 1, 27.009001, -39.238987)">
                            <path fill="#4285F4" d="M -3.264 51.509 C -3.264 50.719 -3.334 49.969 -3.454 49.239 L -14.754 49.239 L -14.754 53.749 L -8.284 53.749 C -8.574 55.229 -9.424 56.479 -10.684 57.329 L -10.684 60.329 L -6.824 60.329 C -4.564 58.239 -3.264 55.159 -3.264 51.509 Z" />
                            <path fill="#34A853" d="M -14.754 63.239 C -11.514 63.239 -8.804 62.159 -6.824 60.329 L -10.684 57.329 C -11.764 58.059 -13.134 58.489 -14.754 58.489 C -17.884 58.489 -20.534 56.379 -21.484 53.529 L -25.464 53.529 L -25.464 56.619 C -21.484 64.539 -13.274 69.969 -3.744 69.969 L -3.744 63.239 Z" />
                            <path fill="#FBBC05" d="M -21.484 53.529 C -21.734 52.809 -21.864 52.039 -21.864 51.239 C -21.864 50.439 -21.724 49.669 -21.484 48.949 L -21.484 45.859 L -25.464 45.859 C -26.284 47.479 -26.754 49.299 -26.754 51.239 C -26.754 53.179 -26.284 54.999 -25.464 56.619 L -21.484 53.529 Z" />
                            <path fill="#EA4335" d="M -14.754 43.989 C -12.984 43.989 -11.404 44.599 -10.154 45.799 L -6.734 42.379 C -8.804 40.449 -11.514 39.239 -14.754 39.239 C -21.484 39.239 -27.134 43.199 -29.074 46.999 L -25.094 50.089 C -24.134 47.369 -21.484 45.259 -18.754 43.989 L -14.754 43.989 Z" />
                        </g>
                    </svg>
                    Continue with Google
                </button>

                <div className="divider">
                    <span>or</span>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <div className="password-label-row">
                            <label>Password</label>
                            {isLogin && (
                                <button
                                    type="button"
                                    className="forgot-btn"
                                    onClick={() => setResetMode(true)}
                                >
                                    Forgot Password?
                                </button>
                            )}
                        </div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="submit-btn" disabled={loading}>
                        {isLogin ? 'Log In' : 'Sign Up'}
                    </button>
                </form>

                <div className="login-footer">
                    <p>
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <button className="link-btn" onClick={() => setIsLogin(!isLogin)}>
                            {isLogin ? 'Sign Up' : 'Log In'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;

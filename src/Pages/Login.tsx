import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { loginUser } from "../services/authApi";
import "./Auth.css";

type LocationState = { message?: string };

export default function Login() {
  const { isAuthenticated, setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const session = await loginUser({ identifier: identifier.trim(), password });
      setSession(session.token, session.user);
      navigate("/", { replace: true });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "로그인에 실패했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-heading"><h1>로그인</h1><p>가입한 아이디 또는 이메일로 로그인해 주세요.</p></div>
      <div className="auth-card">
        <form className="auth-form" onSubmit={handleSubmit}>
          {state?.message ? <p className="auth-message">{state.message}</p> : null}
          {error ? <p className="auth-message auth-message--error" role="alert">{error}</p> : null}
          <div className="auth-field">
            <label htmlFor="login-identifier">아이디 또는 이메일</label>
            <input id="login-identifier" autoComplete="username" required value={identifier} onChange={(event) => setIdentifier(event.target.value)} />
          </div>
          <div className="auth-field">
            <label htmlFor="login-password">비밀번호</label>
            <input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          </div>
          <button className="auth-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "로그인 중..." : "로그인"}</button>
        </form>
      </div>
      <p className="auth-footer">아직 회원이 아니신가요? <Link to="/signup">회원가입</Link></p>
    </section>
  );
}

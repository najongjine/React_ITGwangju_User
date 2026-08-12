import { useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import TurnstileWidget from "../Component/TurnstileWidget";
import { registerUser } from "../services/authApi";
import { openDaumPostcode } from "../services/daumPostcode";
import "./Auth.css";

type SignupForm = {
  username: string;
  email: string;
  realName: string;
  phone: string;
  password: string;
  passwordConfirm: string;
  zipcode: string;
  roadAddress: string;
  detailAddress: string;
};

const initialForm: SignupForm = {
  username: "",
  email: "",
  realName: "",
  phone: "",
  password: "",
  passwordConfirm: "",
  zipcode: "",
  roadAddress: "",
  detailAddress: "",
};

const TURNSTILE_SITE_KEY =
  import.meta.env.VITE_REACT_APP_TURNSTILE_SITE_KEY?.trim() ?? "";

export default function Signup() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const detailAddressRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileError, setTurnstileError] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const updateField = (field: keyof SignupForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleAddressSearch = async () => {
    setError("");
    setIsSearchingAddress(true);
    try {
      const address = await openDaumPostcode();
      if (!address) return;
      setForm((current) => ({
        ...current,
        zipcode: address.zonecode,
        roadAddress: address.roadAddress || address.jibunAddress,
      }));
      requestAnimationFrame(() => detailAddressRef.current?.focus());
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "주소 검색에 실패했습니다.",
      );
    } finally {
      setIsSearchingAddress(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (form.password.length < 8) {
      setError("비밀번호는 8자 이상 입력해 주세요.");
      return;
    }
    if (form.password !== form.passwordConfirm) {
      setError("비밀번호가 서로 일치하지 않습니다.");
      return;
    }
    if (!form.zipcode || !form.roadAddress) {
      setError("주소 검색 버튼으로 주소를 입력해 주세요.");
      return;
    }
    if (!turnstileToken) {
      setError("자동 가입 방지 확인을 완료해 주세요.");
      return;
    }

    setIsSubmitting(true);
    try {
      await registerUser({
        email: form.email.trim(),
        realName: form.realName.trim(),
        username: form.username.trim(),
        password: form.password,
        phone: form.phone.trim(),
        zipcode: form.zipcode,
        roadAddress: form.roadAddress,
        detailAddress: form.detailAddress.trim(),
        turnstileToken,
      });
      navigate("/login", {
        replace: true,
        state: { message: "회원가입이 완료되었습니다. 로그인해 주세요." },
      });
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "회원가입에 실패했습니다.",
      );
      setTurnstileToken("");
      setTurnstileResetKey((current) => current + 1);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-page auth-page--wide">
      <div className="auth-heading">
        <h1>회원가입</h1>
        <p>교육 과정 신청에 사용할 회원 정보를 입력해 주세요.</p>
      </div>
      <div className="auth-card">
        <form className="auth-form" onSubmit={handleSubmit}>
          {error ? (
            <p className="auth-message auth-message--error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="auth-grid">
            <div className="auth-field">
              <label htmlFor="signup-name">이름</label>
              <input
                id="signup-name"
                autoComplete="name"
                required
                value={form.realName}
                onChange={(event) =>
                  updateField("realName", event.target.value)
                }
              />
            </div>
            <div className="auth-field">
              <label htmlFor="signup-phone">연락처</label>
              <input
                id="signup-phone"
                type="tel"
                autoComplete="tel"
                placeholder="010-1234-5678"
                required
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
              />
            </div>
            <div className="auth-field auth-field--full">
              <label htmlFor="signup-email">이메일</label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
              />
            </div>
            <div className="auth-field auth-field--full">
              <label htmlFor="signup-username">아이디</label>
              <input
                id="signup-username"
                autoComplete="username"
                required
                value={form.username}
                onChange={(event) =>
                  updateField("username", event.target.value)
                }
              />
            </div>
            <div className="auth-field">
              <label htmlFor="signup-password">비밀번호</label>
              <input
                id="signup-password"
                type="password"
                minLength={8}
                autoComplete="new-password"
                required
                aria-describedby="signup-password-help"
                value={form.password}
                onChange={(event) =>
                  updateField("password", event.target.value)
                }
              />
              <span className="auth-field__help" id="signup-password-help">
                8자 이상 입력해 주세요.
              </span>
            </div>
            <div className="auth-field">
              <label htmlFor="signup-password-confirm">비밀번호 확인</label>
              <input
                id="signup-password-confirm"
                type="password"
                minLength={8}
                autoComplete="new-password"
                required
                value={form.passwordConfirm}
                onChange={(event) =>
                  updateField("passwordConfirm", event.target.value)
                }
              />
            </div>
            <div className="auth-field auth-field--full">
              <label htmlFor="signup-zipcode">주소</label>
              <div className="auth-address-row">
                <input
                  id="signup-zipcode"
                  readOnly
                  placeholder="우편번호"
                  value={form.zipcode}
                />
                <button
                  className="auth-address-button"
                  type="button"
                  disabled={isSearchingAddress}
                  onClick={handleAddressSearch}
                >
                  {isSearchingAddress ? "불러오는 중..." : "주소 검색"}
                </button>
              </div>
            </div>
            <div className="auth-field auth-field--full">
              <label htmlFor="signup-road-address">도로명 주소</label>
              <input
                id="signup-road-address"
                readOnly
                value={form.roadAddress}
              />
            </div>
            <div className="auth-field auth-field--full">
              <label htmlFor="signup-detail-address">상세 주소</label>
              <input
                ref={detailAddressRef}
                id="signup-detail-address"
                autoComplete="address-line2"
                placeholder="동·호수 등 상세 주소"
                value={form.detailAddress}
                onChange={(event) =>
                  updateField("detailAddress", event.target.value)
                }
              />
            </div>
          </div>
          <TurnstileWidget
            siteKey={TURNSTILE_SITE_KEY}
            resetKey={turnstileResetKey}
            onTokenChange={setTurnstileToken}
            onError={setTurnstileError}
          />
          {turnstileError ? (
            <p className="auth-turnstile__message" role="status">
              {turnstileError}
            </p>
          ) : null}
          <button
            className="auth-button"
            type="submit"
            disabled={isSubmitting || !turnstileToken}
          >
            {isSubmitting ? "가입 처리 중..." : "회원가입"}
          </button>
        </form>
      </div>
      <p className="auth-footer">
        이미 회원이신가요? <Link to="/login">로그인</Link>
      </p>
    </section>
  );
}

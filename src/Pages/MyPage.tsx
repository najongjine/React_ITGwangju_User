import { useEffect, useRef, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { openDaumPostcode } from "../services/daumPostcode";
import {
  changeMyPassword,
  getMyEnrollments,
  updateMyProfile,
  type AuthUser,
  type MyEnrollment,
  type UpdateProfilePayload,
} from "../services/authApi";
import "./MyPage.css";

const emptyProfile: UpdateProfilePayload = {
  realName: "",
  phone: "",
  zipcode: "",
  roadAddress: "",
  detailAddress: "",
};

type ProfileFormProps = {
  token: string;
  user: AuthUser;
  onSessionUpdate: (token: string, user: AuthUser) => void;
};

function ProfileForm({ token, user, onSessionUpdate }: ProfileFormProps) {
  const detailAddressRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<UpdateProfilePayload>(() => ({
    ...emptyProfile,
    realName: user.realName ?? "",
    phone: user.phone ?? "",
    zipcode: user.zipcode ?? "",
    roadAddress: user.roadAddress ?? "",
    detailAddress: user.detailAddress ?? "",
  }));
  const [isSaving, setIsSaving] = useState(false);
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const updateField = (field: keyof UpdateProfilePayload, value: string) => {
    setSaveMessage("");
    setProfile((current) => ({ ...current, [field]: value }));
  };

  const handleAddressSearch = async () => {
    setSaveMessage("");
    setIsSearchingAddress(true);
    try {
      const address = await openDaumPostcode();
      if (!address) return;
      setProfile((current) => ({
        ...current,
        zipcode: address.zonecode,
        roadAddress: address.roadAddress || address.jibunAddress,
      }));
      requestAnimationFrame(() => detailAddressRef.current?.focus());
    } catch (error) {
      setSaveMessage(error instanceof Error ? error.message : "주소 검색을 열지 못했습니다.");
    } finally {
      setIsSearchingAddress(false);
    }
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaveMessage("");
    setIsSaving(true);
    try {
      const updatedUser = await updateMyProfile(token, {
        realName: profile.realName.trim(),
        phone: profile.phone.trim(),
        zipcode: profile.zipcode,
        roadAddress: profile.roadAddress,
        detailAddress: profile.detailAddress.trim(),
      });
      onSessionUpdate(token, updatedUser);
      setSaveMessage("내 정보가 저장되었습니다.");
    } catch (error) {
      setSaveMessage(error instanceof Error ? error.message : "내 정보를 저장하지 못했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form className="profile-form" onSubmit={handleSave}>
      <div className="profile-field">
        <label htmlFor="mypage-email">이메일</label>
        <input id="mypage-email" value={user.email ?? ""} readOnly />
        <span>로그인에 사용하는 이메일은 변경할 수 없습니다.</span>
      </div>
      <div className="profile-form__row">
        <div className="profile-field">
          <label htmlFor="mypage-name">이름</label>
          <input id="mypage-name" autoComplete="name" required value={profile.realName} onChange={(event) => updateField("realName", event.target.value)} />
        </div>
        <div className="profile-field">
          <label htmlFor="mypage-phone">연락처</label>
          <input id="mypage-phone" type="tel" autoComplete="tel" required placeholder="010-1234-5678" value={profile.phone} onChange={(event) => updateField("phone", event.target.value)} />
        </div>
      </div>
      <div className="profile-field">
        <label htmlFor="mypage-zipcode">주소</label>
        <div className="profile-address">
          <input id="mypage-zipcode" value={profile.zipcode} placeholder="우편번호" readOnly />
          <button type="button" onClick={handleAddressSearch} disabled={isSearchingAddress}>{isSearchingAddress ? "검색 중..." : "주소 찾기"}</button>
        </div>
      </div>
      <div className="profile-field">
        <label htmlFor="mypage-road-address" className="sr-only">도로명 주소</label>
        <input id="mypage-road-address" value={profile.roadAddress} placeholder="도로명 주소" readOnly />
      </div>
      <div className="profile-field">
        <label htmlFor="mypage-detail-address" className="sr-only">상세 주소</label>
        <input ref={detailAddressRef} id="mypage-detail-address" autoComplete="address-line2" value={profile.detailAddress} placeholder="상세 주소" onChange={(event) => updateField("detailAddress", event.target.value)} />
      </div>
      {saveMessage ? <p className="profile-message" role="status">{saveMessage}</p> : null}
      <button className="profile-submit" type="submit" disabled={isSaving}>{isSaving ? "저장 중..." : "내 정보 저장"}</button>
    </form>
  );
}

function PasswordForm({ token }: { token: string }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const clearMessage = () => {
    setMessage("");
    setIsError(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearMessage();

    if (newPassword.length < 8) {
      setIsError(true);
      setMessage("새 비밀번호는 8자 이상 입력해 주세요.");
      return;
    }
    if (newPassword !== passwordConfirm) {
      setIsError(true);
      setMessage("새 비밀번호와 비밀번호 확인이 일치하지 않습니다.");
      return;
    }
    if (currentPassword === newPassword) {
      setIsError(true);
      setMessage("새 비밀번호는 현재 비밀번호와 다르게 입력해 주세요.");
      return;
    }

    setIsSaving(true);
    try {
      await changeMyPassword(token, { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setPasswordConfirm("");
      setMessage("비밀번호가 변경되었습니다.");
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "비밀번호를 변경하지 못했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form className="profile-form password-form" onSubmit={handleSubmit}>
      <div className="profile-field">
        <label htmlFor="mypage-current-password">현재 비밀번호</label>
        <input
          id="mypage-current-password"
          type="password"
          autoComplete="current-password"
          required
          value={currentPassword}
          onChange={(event) => { clearMessage(); setCurrentPassword(event.target.value); }}
        />
      </div>
      <div className="profile-field">
        <label htmlFor="mypage-new-password">새 비밀번호</label>
        <input
          id="mypage-new-password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          aria-describedby="mypage-password-help"
          value={newPassword}
          onChange={(event) => { clearMessage(); setNewPassword(event.target.value); }}
        />
        <span id="mypage-password-help">8자 이상 입력해 주세요.</span>
      </div>
      <div className="profile-field">
        <label htmlFor="mypage-password-confirm">새 비밀번호 확인</label>
        <input
          id="mypage-password-confirm"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          value={passwordConfirm}
          onChange={(event) => { clearMessage(); setPasswordConfirm(event.target.value); }}
        />
      </div>
      {message ? <p className={`profile-message${isError ? " profile-message--error" : ""}`} role={isError ? "alert" : "status"}>{message}</p> : null}
      <button className="profile-submit" type="submit" disabled={isSaving}>{isSaving ? "변경 중..." : "비밀번호 변경"}</button>
    </form>
  );
}

const statusInfo: Record<string, { label: string; className: string; description: string }> = {
  pending: {
    label: "확인 중",
    className: "pending",
    description: "담당자가 신청 내용을 확인하고 있습니다.",
  },
  approved: {
    label: "승인",
    className: "approved",
    description: "수강 신청이 승인되었습니다.",
  },
  rejected: {
    label: "미선발",
    className: "rejected",
    description: "이번 과정에는 선발되지 않았습니다.",
  },
};

function formatDate(value?: string | null) {
  if (!value) return "일정 미정";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "long", day: "numeric" }).format(date);
}

function formatPeriod(enrollment: MyEnrollment) {
  const { startDate, endDate } = enrollment.session;
  if (!startDate && !endDate) return "교육 일정 미정";
  if (!endDate || startDate === endDate) return formatDate(startDate || endDate);
  return `${formatDate(startDate)} ~ ${formatDate(endDate)}`;
}

export default function MyPage() {
  const { isAuthenticated, setSession, status, token, user } = useAuth();
  const [enrollments, setEnrollments] = useState<MyEnrollment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!token) return;
    let active = true;
    getMyEnrollments(token)
      .then((data) => {
        if (active) setEnrollments(data);
      })
      .catch((error) => {
        if (active) setLoadError(error instanceof Error ? error.message : "신청 내역을 불러오지 못했습니다.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  if (status === "checking") {
    return <div className="mypage-state" role="status">로그인 정보를 확인하고 있습니다.</div>;
  }

  if (!isAuthenticated || !token) {
    return <Navigate to="/login" replace state={{ message: "마이페이지는 로그인 후 이용할 수 있습니다." }} />;
  }

  const displayName = user?.realName || user?.username || "회원";

  return (
    <section className="mypage">
      <div className="mypage__heading">
        <div>
          <span className="mypage__eyebrow">MY PAGE</span>
          <h1>{displayName}님의 마이페이지</h1>
          <p>수강 신청 결과와 내 연락처를 한눈에 확인하세요.</p>
        </div>
        <div className="mypage__summary" aria-label={`전체 수강 신청 ${enrollments.length}건`}>
          <span>수강 신청</span>
          <strong>{enrollments.length}<small>건</small></strong>
        </div>
      </div>

      <div className="mypage__layout">
        <article className="mypage-card mypage-card--courses">
          <div className="mypage-card__heading">
            <div>
              <h2>내 수강 신청</h2>
              <p>과정별 신청 결과를 확인할 수 있습니다.</p>
            </div>
          </div>

          {isLoading ? (
            <div className="mypage-empty" role="status">신청 내역을 불러오고 있습니다.</div>
          ) : loadError ? (
            <div className="mypage-empty mypage-empty--error" role="alert">{loadError}</div>
          ) : enrollments.length === 0 ? (
            <div className="mypage-empty">
              <strong>아직 신청한 과정이 없습니다.</strong>
              <span>원하는 과정을 신청하면 이곳에서 진행 상태를 확인할 수 있습니다.</span>
            </div>
          ) : (
            <div className="enrollment-list">
              {enrollments.map((enrollment) => {
                const info = statusInfo[enrollment.status] ?? statusInfo.pending;
                return (
                  <div className="enrollment-item" key={enrollment.id}>
                    <div className="enrollment-item__main">
                      <span className={`enrollment-status enrollment-status--${info.className}`}>{info.label}</span>
                      <h3>{enrollment.course.courseName}</h3>
                      <p>{enrollment.session.sessionName || `${enrollment.session.sessionNo ?? ""}회차`}</p>
                    </div>
                    <dl className="enrollment-item__details">
                      <div><dt>교육 기간</dt><dd>{formatPeriod(enrollment)}</dd></div>
                      <div><dt>현재 상태</dt><dd>{info.description}</dd></div>
                    </dl>
                  </div>
                );
              })}
            </div>
          )}
        </article>

        <div className="mypage-sidebar">
          <article className="mypage-card mypage-card--profile">
            <div className="mypage-card__heading">
              <div>
                <h2>내 정보</h2>
                <p>연락받을 정보를 정확하게 입력해 주세요.</p>
              </div>
            </div>
            {user ? <ProfileForm key={user.id} token={token} user={user} onSessionUpdate={setSession} /> : <div className="mypage-empty" role="status">내 정보를 불러오고 있습니다.</div>}
          </article>

          <details className="mypage-card mypage-card--password">
            <summary className="mypage-card__heading password-disclosure">
              <span>
                <strong>비밀번호 변경</strong>
                <small>안전한 계정 사용을 위해 비밀번호를 관리해 주세요.</small>
              </span>
              <span className="password-disclosure__icon" aria-hidden="true" />
            </summary>
            <PasswordForm token={token} />
          </details>
        </div>
      </div>

    </section>
  );
}

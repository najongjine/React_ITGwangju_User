import React from "react";
import { NavLink } from "react-router-dom";
import Button from "../components/common/Button";
import { useAuth } from "../contexts/AuthContext";
import "./Header.css";

const Header: React.FC = () => {
  const { clearToken, isAuthenticated, status, user } = useAuth();

  return (
    <header className="header">
      <div className="header-main">
        <NavLink to="/" className="header-logo" aria-label="광주 IT 교육센터 홈">
          <span className="header-logo__mark" aria-hidden="true">IT</span>
          <span>광주 IT 교육센터</span>
        </NavLink>
        <nav className="header-nav" aria-label="주요 메뉴">
          <NavLink to="/" end className={({ isActive }) => isActive ? "header-menu active" : "header-menu"}>홈</NavLink>
        </nav>
        <div className="header-right">
          {status === "checking" ? (
            <span className="header-status">로그인 확인 중...</span>
          ) : isAuthenticated ? (
            <div className="header-user">
              <span className="header-user__name">{user?.realName || user?.username || user?.email || "회원"}님</span>
              <NavLink to="/mypage" className={({ isActive }) => isActive ? "header-mypage active" : "header-mypage"}>마이페이지</NavLink>
              <Button variant="secondary" onClick={clearToken}>로그아웃</Button>
            </div>
          ) : (
            <div className="header-auth">
              <NavLink to="/login" className="header-login">로그인</NavLink>
              <NavLink to="/signup" className="header-signup">회원가입</NavLink>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

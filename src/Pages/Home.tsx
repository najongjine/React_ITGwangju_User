import { Link } from "react-router-dom";
import "./Home.css";

export default function Home() {
  return (
    <section className="home">
      <div className="home__content">
        <span className="home__eyebrow">국비지원 IT 교육</span>
        <h1>배움이 새로운 기회가 되는 곳</h1>
        <p>광주 IT 교육센터 홈페이지입니다. 교육 과정과 모집 소식은 곧 이곳에서 만나보실 수 있습니다.</p>
        <div className="home__actions">
          <Link to="/signup" className="home__primary">회원가입</Link>
          <Link to="/login" className="home__secondary">로그인</Link>
        </div>
      </div>
      <div className="home__visual" aria-hidden="true">
        <div className="home__visual-card">
          <span>GROW WITH IT</span>
          <strong>내일을 준비하는<br />가장 확실한 시작</strong>
        </div>
      </div>
    </section>
  );
}

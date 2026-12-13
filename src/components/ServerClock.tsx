
import { useEffect, useState } from "react";

import {
  Clock,
  ExternalLink,
  Timer,
  Globe,
  Info,
} from "lucide-react";

export default function ServerClock() {
  const [now, setNow] = useState(
    () => new Date()
  );

  // 실시간 시계 갱신
  useEffect(() => {
    const timer = window.setInterval(
      () => setNow(new Date()),
      30
    );

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  // 한국 표준시 날짜
  const koreanDate =
    new Intl.DateTimeFormat("ko-KR", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    }).format(now);

  // 한국 표준시 시간
  const koreanTime =
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Seoul",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).format(now);

  // 밀리초 표시
  const milliseconds = String(
    now.getMilliseconds()
  ).padStart(3, "0");

  // 네이버 서버시간 검색
  const naverTimeUrl =
    "https://search.naver.com/search.naver?query=" +
    encodeURIComponent("네이버 서버시간");

  // 한남대학교 서버시간 검색
  const hannamTimeUrl =
    "https://search.naver.com/search.naver?query=" +
    encodeURIComponent(
      "한남대학교 수강신청 서버시간"
    );

  // 네이비즘 한남대학교 서버시간
  const navyismUrl =
    "https://time.navyism.com/?host=unihints.hannam.ac.kr";

  return (
    <section className="server-clock-card">
      <div className="section-heading">
        <div className="section-icon">
          <Clock size={25} />
        </div>

        <div>
          <h3>실시간 수강신청 시계</h3>
          <p>REGISTRATION TIME CHECK</p>
        </div>
      </div>

      <div className="clock-display">
        <div className="clock-date">
          {koreanDate}
        </div>

        <div className="clock-time">
          {koreanTime}

          <span
            style={{
              fontSize: "0.4em",
              color: "#8b80bd",
              marginLeft: 4,
            }}
          >
            .{milliseconds}
          </span>
        </div>

        <div className="clock-zone">
          KST · 한국 표준시
        </div>
      </div>

      <p className="clock-description">
        <Timer size={15} />
        {" "}
        실시간 수강신청 연습용 시계
      </p>

      {/* 네이버 서버시간 */}
      <a
        href={naverTimeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="server-clock-link"
        style={{
          background: "#03C75A",
          color: "#ffffff",
          padding: "15px 12px",
        }}
      >
        <strong
          style={{
            fontSize: 20,
            fontWeight: 900,
          }}
        >
          N
        </strong>

        네이버 서버시간 확인

        <ExternalLink size={16} />
      </a>

      {/* 한남대학교 서버시간 검색 */}
      <a
        href={hannamTimeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="server-clock-link"
      >
        <Globe size={18} />

        한남대학교 서버시간 검색

        <ExternalLink size={16} />
      </a>

      {/* 네이비즘 서버시간 */}
      <a
        href={navyismUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="server-clock-link"
        style={{
          background: "#eeeaf8",
          color: "#796ba8",
        }}
      >
        <Clock size={18} />

        네이비즘 서버시간 확인

        <ExternalLink size={16} />
      </a>

      <div
        className="dashboard-notice"
        style={{
          marginTop: 18,
          padding: 12,
          fontSize: 11,
        }}
      >
        <Info size={17} />

        <div>
          <strong>서버시간 이용 안내</strong>

          <p>
            위 실시간 시계는 사용자의 기기
            시간을 한국 표준시로 표시합니다.
          </p>

          <p>
            실제 수강신청 전에는 네이버 또는
            네이비즘을 통해 학교 서버시간을
            별도로 확인해 주세요.
          </p>

          <p>
            외부 서버시간 확인 결과는
            네트워크 지연 등의 영향을 받을
            수 있습니다.
          </p>
        </div>
      </div>
    </section>
  );
}


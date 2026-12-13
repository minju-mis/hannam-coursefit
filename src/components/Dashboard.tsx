
import {
  GraduationCap,
  BookOpen,
  CalendarDays,
  Target,
  Clock,
  Sparkles,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  ClipboardCheck,
  LayoutDashboard,
  ChartNoAxesCombined,
  Search,
  Timer,
  Info,
  Check,
} from "lucide-react";

import ServerClock from "./ServerClock";
import HolidayCalendar from "./HolidayCalendar";

import type {
  Course,
  Page,
  PlanType,
  PracticeRecord,
} from "../types";

import {
  getTotalCredits,
  getAllConflicts,
} from "../utils/scheduleUtils";

interface DashboardProps {
  courses: Course[];
  selectedCourses: Course[];
  activePlan: PlanType;
  maxCredits: number;
  earnedCredits: number;
  graduationTarget: number;
  history: PracticeRecord[];
  onNavigate: (page: Page) => void;
}

export default function Dashboard({
  courses,
  selectedCourses,
  activePlan,
  maxCredits,
  earnedCredits,
  graduationTarget,
  history,
  onNavigate,
}: DashboardProps) {

  // 신청 예정 학점
  const plannedCredits =
    getTotalCredits(selectedCourses);

  // 추가 신청 가능 학점
  const remainingCredits = Math.max(
    0,
    maxCredits - plannedCredits
  );

  // 이번 학기 이수 후 예상 학점
  const expectedCredits =
    earnedCredits + plannedCredits;

  // 시간표 충돌 검사
  const conflicts =
    getAllConflicts(selectedCourses);

  // 공식 졸업학점 기준 등록 여부
  const hasGraduationTarget =
    graduationTarget > 0;

  // 졸업학점 달성률
  const graduationProgress =
    hasGraduationTarget
      ? Math.min(
          100,
          Math.round(
            (earnedCredits /
              graduationTarget) * 100
          )
        )
      : null;

  // 졸업까지 남은 학점
  const remainingGraduationCredits =
    hasGraduationTarget
      ? Math.max(
          0,
          graduationTarget - earnedCredits
        )
      : null;

  // 평균 수강신청 성공률
  const averageSuccessRate =
    history.length > 0
      ? Math.round(
          history.reduce(
            (sum, record) =>
              sum + record.successRate,
            0
          ) / history.length
        )
      : null;

  // 전체 개설 교과목 수
  const uniqueCourseCount =
    new Set(
      courses.map((course) => course.code)
    ).size;

  // 수강신청 준비도
  const preparationItems = [
    {
      title: "개설 강의 데이터 확인",
      description:
        "경영정보학과 개설 강의 목록을 확인합니다.",
      completed: courses.length > 0,
    },
    {
      title: "나의 시간표 구성",
      description:
        "PLAN A 또는 PLAN B에 원하는 강의를 추가합니다.",
      completed: selectedCourses.length > 0,
    },
    {
      title: "시간표 충돌 확인",
      description:
        "선택한 강의들의 수업시간이 겹치지 않는지 확인합니다.",
      completed:
        selectedCourses.length > 0 &&
        conflicts.length === 0,
    },
    {
      title: "개인별 신청 가능 학점 확인",
      description:
        "선택한 강의가 신청 가능 학점을 초과하지 않는지 확인합니다.",
      completed:
        selectedCourses.length > 0 &&
        maxCredits > 0 &&
        plannedCredits <= maxCredits,
    },
    {
      title: "실전 수강신청 리허설",
      description:
        "4자리 랜덤번호 인증과 수강신청 경쟁을 미리 연습합니다.",
      completed: history.length > 0,
    },
  ];

  const completedPreparationCount =
    preparationItems.filter(
      (item) => item.completed
    ).length;

  const preparationScore = Math.round(
    (completedPreparationCount /
      preparationItems.length) * 100
  );

  // 바로가기 메뉴
  const quickMenus = [
    {
      page: "courses" as Page,
      title: "강의 검색",
      english: "COURSE SEARCH",
      description:
        "과목명, 교수명, 학년, 이수구분을 기준으로 원하는 강의를 찾아보세요.",
      icon: Search,
      color: "#eeeaf8",
      iconColor: "#8173b0",
    },
    {
      page: "timetable" as Page,
      title: "나의 시간표",
      english: "MY TIMETABLE",
      description:
        "PLAN A와 PLAN B를 구성하고 시간표 충돌 및 신청 학점을 확인하세요.",
      icon: CalendarDays,
      color: "#e0f1eb",
      iconColor: "#5b9c87",
    },
    {
      page: "credits" as Page,
      title: "학점 관리",
      english: "CREDIT MANAGEMENT",
      description:
        "나의 학적 정보, 취득학점, 이수 완료 과목과 신청 가능 학점을 관리하세요.",
      icon: GraduationCap,
      color: "#e0eaf7",
      iconColor: "#688ab6",
    },
    {
      page: "recommendations" as Page,
      title: "맞춤형 강의 추천",
      english: "COURSE RECOMMENDATION",
      description:
        "학년과 이수 현황, 시간표를 바탕으로 나에게 필요한 강의를 추천받으세요.",
      icon: Sparkles,
      color: "#f8e6d8",
      iconColor: "#b78763",
    },
    {
      page: "rehearsal" as Page,
      title: "실전 수강신청 리허설",
      english: "REGISTRATION REHEARSAL",
      description:
        "자동수강신청, 장바구니, 본수강신청 및 4자리 번호 인증을 연습하세요.",
      icon: Timer,
      color: "#eeeaf8",
      iconColor: "#8173b0",
    },
    {
      page: "history" as Page,
      title: "연습 기록 및 통계",
      english: "PRACTICE ANALYTICS",
      description:
        "수강신청 성공률, 소요 시간, 실패 원인을 분석하고 실전 전략을 개선하세요.",
      icon: ChartNoAxesCombined,
      color: "#e0f1eb",
      iconColor: "#5b9c87",
    },
  ];

  return (
    <div className="dashboard-page">

      {/* ==============================
          메인 배너
      ============================== */}

      <section className="hero-banner">
        <div className="hero-content">

          <div className="hero-eyebrow">
            <span className="live-dot" />
            2026-2 ACADEMIC SEMESTER
          </div>

          <h1>
            성공적인 수강신청,
            <br />
            준비에서 시작됩니다.
          </h1>

          <p>
            강의 탐색부터 시간표 구성,
            개인별 학점 관리와 맞춤형 강의 추천,
            실제 수강신청을 대비한 실전 리허설까지.
            한남대 코스핏에서 나만의 수강 계획을
            준비해 보세요.
          </p>

          <div className="hero-actions">

            <button
              className="primary-button"
              onClick={() =>
                onNavigate("rehearsal")
              }
            >
              <Timer size={19} />
              수강신청 연습 시작
              <ArrowRight size={17} />
            </button>

            <button
              className="secondary-button"
              onClick={() =>
                onNavigate("courses")
              }
            >
              <BookOpen size={19} />
              개설 강의 탐색
            </button>

          </div>
        </div>

        <div className="hero-decoration">
          <GraduationCap size={130} />

          <div className="hero-decoration-text">
            HANNAM COURSE FIT
          </div>
        </div>
      </section>

      {/* ==============================
          핵심 통계 카드
      ============================== */}

      <section className="dashboard-stats">

        {/* 개설 강의 */}
        <article className="stat-card">
          <div className="stat-icon lavender">
            <BookOpen size={25} />
          </div>

          <span className="stat-label">
            개설 강의
          </span>

          <div className="stat-value">
            {courses.length}
            <span>개 분반</span>
          </div>

          <p className="stat-footer">
            총 {uniqueCourseCount}개 교과목
            · 경영정보학과
          </p>
        </article>

        {/* 신청 예정 학점 */}
        <article className="stat-card">
          <div className="stat-icon mint">
            <GraduationCap size={25} />
          </div>

          <span className="stat-label">
            신청 예정 학점
          </span>

          <div className="stat-value">
            {plannedCredits}

            <span>
              / {maxCredits}학점
            </span>
          </div>

          <p className="stat-footer">
            PLAN {activePlan}
            {" · "}
            추가 신청 가능 {remainingCredits}학점
          </p>
        </article>

        {/* 시간표 충돌 */}
        <article className="stat-card">
          <div
            className={
              conflicts.length > 0
                ? "stat-icon danger"
                : "stat-icon blue"
            }
          >
            {conflicts.length > 0 ? (
              <AlertTriangle size={25} />
            ) : (
              <CalendarDays size={25} />
            )}
          </div>

          <span className="stat-label">
            시간표 충돌
          </span>

          <div className="stat-value">
            {conflicts.length}
            <span>건</span>
          </div>

          <p className="stat-footer">
            {selectedCourses.length === 0
              ? "선택한 강의가 없습니다."
              : conflicts.length === 0
                ? "수업시간 충돌 없음"
                : "시간표 확인이 필요합니다."}
          </p>
        </article>

        {/* 연습 성공률 */}
        <article className="stat-card">
          <div className="stat-icon peach">
            <Target size={25} />
          </div>

          <span className="stat-label">
            평균 수강신청 성공률
          </span>

          <div className="stat-value">
            {averageSuccessRate ?? "-"}
            <span>%</span>
          </div>

          <p className="stat-footer">
            {history.length > 0
              ? `총 ${history.length}회 연습 기록`
              : "아직 연습 기록이 없습니다."}
          </p>
        </article>

      </section>

      {/* ==============================
          학점 관리 / 실시간 정보
      ============================== */}

      <section className="dashboard-middle">

        {/* 왼쪽 영역 */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            minWidth: 0,
          }}
        >

          {/* 졸업학점 달성 현황 */}
          <article className="credit-overview">

            <div className="section-heading">
              <div className="section-icon">
                <GraduationCap size={25} />
              </div>

              <div>
                <h3>졸업학점 달성 현황</h3>
                <p>GRADUATION PROGRESS</p>
              </div>
            </div>

            <div className="credit-progress-title">
              <strong>{earnedCredits}</strong>

              <span>
                {hasGraduationTarget
                  ? `/ ${graduationTarget}학점`
                  : "학점 취득"}
              </span>
            </div>

            {hasGraduationTarget ? (
              <>
                <div className="credit-progress-track">
                  <div
                    className="credit-progress-fill"
                    style={{
                      width:
                        `${graduationProgress ?? 0}%`,
                    }}
                  />
                </div>

                <div className="progress-caption">
                  <span>현재 총 학점 달성률</span>

                  <strong>
                    {graduationProgress}%
                  </strong>
                </div>
              </>
            ) : (
              <div className="dashboard-notice">
                <Info size={19} />

                <p>
                  현재 입학연도의 공식 졸업 기준이
                  등록되지 않았습니다.
                  취득학점 관리는 계속 이용할 수 있습니다.
                </p>
              </div>
            )}

            <div className="credit-detail-grid">

              <div>
                <span>현재 취득학점</span>

                <strong>
                  {earnedCredits}학점
                </strong>
              </div>

              <div>
                <span>이수 후 예상 학점</span>

                <strong>
                  {expectedCredits}학점
                </strong>
              </div>

              <div>
                <span>졸업까지 남은 학점</span>

                <strong>
                  {remainingGraduationCredits !== null
                    ? `${remainingGraduationCredits}학점`
                    : "확인 필요"}
                </strong>
              </div>

            </div>

            <p className="credit-notice">
              예상 학점은 선택한 모든 강의를
              신규 이수한다고 가정한 참고값입니다.
              재수강 및 중복 학점을 제외한 자세한
              이수 현황은 학점 관리에서 확인할 수 있습니다.
            </p>

            <button
              className="detail-link"
              onClick={() =>
                onNavigate("credits")
              }
            >
              자세한 학점 관리
              <ArrowUpRight size={17} />
            </button>

          </article>

          {/* ==============================
              수강신청 준비도
          ============================== */}

          <article className="preparation-card">

            <div className="section-heading">
              <div className="section-icon">
                <ClipboardCheck size={25} />
              </div>

              <div>
                <h3>나의 수강신청 준비도</h3>
                <p>REGISTRATION READINESS</p>
              </div>
            </div>

            <div className="preparation-score">
              {preparationScore}%
            </div>

            <div className="preparation-progress">

              <div className="credit-progress-track">
                <div
                  className="credit-progress-fill"
                  style={{
                    width: `${preparationScore}%`,
                    background:
                      "linear-gradient(90deg, #79bba9, #a4d2c4)",
                  }}
                />
              </div>

              <div className="progress-caption">
                <span>
                  전체 준비 항목
                </span>

                <strong>
                  {completedPreparationCount}
                  /{preparationItems.length} 완료
                </strong>
              </div>

            </div>

            <div className="preparation-list">
              {preparationItems.map((item) => (
                <div
                  key={item.title}
                  className={
                    item.completed
                      ? "preparation-item completed"
                      : "preparation-item"
                  }
                >

                  <div className="check-indicator">
                    {item.completed ? (
                      <Check size={15} />
                    ) : (
                      <Clock size={14} />
                    )}
                  </div>

                  <div
                    style={{
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    <strong>
                      {item.title}
                    </strong>

                    <p
                      style={{
                        fontSize: 11,
                        marginTop: 4,
                        opacity: 0.8,
                      }}
                    >
                      {item.description}
                    </p>
                  </div>

                  {item.completed && (
                    <CheckCircle2 size={18} />
                  )}

                </div>
              ))}
            </div>

            <button
              className="detail-link"
              onClick={() =>
                onNavigate("rehearsal")
              }
              style={{ marginTop: 15 }}
            >
              실전 수강신청 연습하기
              <ArrowUpRight size={17} />
            </button>

          </article>

        </div>

        {/* ==============================
            오른쪽 영역
            실시간 시계 + 공휴일 API
        ============================== */}

        <div className="dashboard-clock-column">

          {/* 실시간 수강신청 시계 */}
          <ServerClock />

          {/* 실제 외부 공휴일 API */}
          <HolidayCalendar />

        </div>

      </section>

      {/* ==============================
          주요 기능 바로가기
      ============================== */}

      <section className="quick-menu-section">

        <div className="quick-menu-heading">

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 6,
            }}
          >
            <LayoutDashboard
              size={24}
              color="#8b80bd"
            />

            <h2>나만의 수강신청 준비</h2>
          </div>

          <p>
            수강신청에 필요한 모든 기능을
            한 곳에서 이용하세요.
          </p>

        </div>

        <div className="quick-menu-grid">

          {quickMenus.map((menu, index) => {
            const Icon = menu.icon;

            return (
              <button
                key={menu.page}
                className="quick-menu-card"
                onClick={() =>
                  onNavigate(menu.page)
                }
              >

                <div className="quick-menu-top">

                  <div
                    className="quick-menu-icon"
                    style={{
                      background: menu.color,
                      color: menu.iconColor,
                    }}
                  >
                    <Icon size={26} />
                  </div>

                  <span className="menu-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                </div>

                <div>
                  <span
                    style={{
                      color: menu.iconColor,
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: 1,
                    }}
                  >
                    {menu.english}
                  </span>

                  <h3
                    style={{ marginTop: 8 }}
                  >
                    {menu.title}
                  </h3>

                  <p>{menu.description}</p>
                </div>

                <div className="quick-menu-bottom">
                  <span>자세히 보기</span>
                  <ArrowUpRight size={19} />
                </div>

              </button>
            );
          })}

        </div>

      </section>

      {/* ==============================
          서비스 이용 안내
      ============================== */}

      <section className="dashboard-notice">

        <Info size={23} />

        <div>
          <strong>
            HANNAM COURSE FIT 이용 안내
          </strong>

          <p>
            본 서비스는 한남대학교 경영정보학과
            학생들의 수강신청 준비를 돕기 위해
            제작된 비공식 웹앱입니다.
          </p>

          <p>
            강의 데이터는 등록된 2026학년도 2학기
            경영정보학과 강의 목록을 기반으로 하며,
            수강 정원 및 신청 인원은 실전 연습을 위한
            시뮬레이션 데이터입니다.
          </p>

          <p>
            공휴일 정보는 Nager.Date Open API를
            통해 실제 외부 데이터를 조회합니다.
          </p>

          <p>
            실시간 시계는 사용자의 기기 시간을
            한국 표준시로 표시하며,
            실제 학교 서버시간과는 다를 수 있습니다.
          </p>

          <p>
            학생 정보, 시간표 및 수강신청 연습 기록은
            현재 브라우저의 LocalStorage에 저장됩니다.
            실제 학교 수강신청 시스템과 연결되지 않습니다.
          </p>
        </div>

      </section>

      {/* ==============================
          하단 푸터
      ============================== */}

      <footer className="app-footer">
        <strong>
          HANNAM COURSE FIT
        </strong>

        <p>
          한남대학교 경영정보학과 맞춤형
          수강신청 지원 및 실전 리허설 플랫폼
        </p>

        <p>
          React · TypeScript · Vite ·
          Nager.Date Open API · Recharts
        </p>

        <p>
          © 2026 HANNAM COURSE FIT.
          University Project.
        </p>
      </footer>

    </div>
  );
}

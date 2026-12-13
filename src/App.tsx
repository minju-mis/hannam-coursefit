
import { useEffect, useState } from "react";

import {
  AlertTriangle,
  LoaderCircle,
  RefreshCw,
  CalendarDays,
  Info,
} from "lucide-react";

// 화면 컴포넌트
import Header from "./components/Header";
import StudentSetup from "./components/StudentSetup";
import Dashboard from "./components/Dashboard";
import CourseSearch from "./components/CourseSearch";
import Timetable from "./components/Timetable";
import CreditManager from "./components/CreditManager";
import Recommendations from "./components/Recommendations";
import Rehearsal from "./components/Rehearsal";
import PracticeHistory from "./components/PracticeHistory";

// API
import { getCourses } from "./services/courseApi";

import {
  getGraduationRules,
  type GraduationRules,
} from "./services/graduationApi";

import {
  getTodayHoliday,
} from "./services/holidayApi";

// 데이터 타입
import type {
  Course,
  Page,
  PlanType,
  StudentProfile,
  PracticeRecord,
  Holiday,
} from "./types";

// 시간표 관련 기능
import {
  findConflicts,
  getTotalCredits,
} from "./utils/scheduleUtils";

// 데이터 저장 기능
import {
  isProfileConfigured,
  completeProfileSetup,
  loadProfile,
  saveProfile,
  loadPlan,
  savePlan,
  loadActivePlan,
  saveActivePlan,
  loadHistory,
  savePracticeRecord,
  deletePracticeRecord,
  clearHistory,
} from "./utils/storageUtils";

import "./App.css";

export default function App() {
  // 최초 학생 정보 설정 여부
  const [profileConfigured, setProfileConfigured] =
    useState<boolean>(
      () => isProfileConfigured()
    );

  // 현재 메뉴
  const [currentPage, setCurrentPage] =
    useState<Page>("dashboard");

  // 개설 강의 데이터
  const [courses, setCourses] =
    useState<Course[]>([]);

  // 졸업학점 기준
  const [rules, setRules] =
    useState<GraduationRules | null>(null);

  // 학생 정보
  const [profile, setProfile] =
    useState<StudentProfile>(
      () => loadProfile()
    );

  // PLAN A / PLAN B
  const [planA, setPlanA] =
    useState<Course[]>(
      () => loadPlan("A")
    );

  const [planB, setPlanB] =
    useState<Course[]>(
      () => loadPlan("B")
    );

  const [activePlan, setActivePlan] =
    useState<PlanType>(
      () => loadActivePlan()
    );

  // 연습 기록
  const [history, setHistory] =
    useState<PracticeRecord[]>(
      () => loadHistory()
    );

  // API 상태
  const [loading, setLoading] =
    useState(true);

  const [courseError, setCourseError] =
    useState("");

  const [rulesError, setRulesError] =
    useState("");

  // 공휴일 정보
  const [todayHoliday, setTodayHoliday] =
    useState<Holiday | null>(null);

  const [holidayError, setHolidayError] =
    useState(false);

  // 안내 메시지
  const [notice, setNotice] =
    useState("");

  // 현재 선택된 시간표
  const selectedCourses =
    activePlan === "A"
      ? planA
      : planB;

  const maxCredits = profile.maxCredits;

  // 입학연도별 공식 기준 확인
  const supportedAdmissionYear =
    rules !== null &&
    profile.admissionYear ===
      rules.graduation.supportedAdmissionYear;

  const graduationTarget =
    supportedAdmissionYear
      ? rules.graduation.totalCredits
      : 0;

  // 최초 실행 시 강의 및 학점 데이터 조회
  useEffect(() => {
    let cancelled = false;

    async function initializeApp() {
      const results =
        await Promise.allSettled([
          getCourses(),
          getGraduationRules(),
        ]);

      if (cancelled) return;

      const courseResult = results[0];
      const rulesResult = results[1];

      if (
        courseResult.status === "fulfilled"
      ) {
        setCourses(courseResult.value);
        setCourseError("");
      } else {
        setCourseError(
          "강의 데이터를 불러오지 못했습니다. public/courses.json 파일을 확인해 주세요."
        );
      }

      if (
        rulesResult.status === "fulfilled"
      ) {
        setRules(rulesResult.value);
        setRulesError("");
      } else {
        setRulesError(
          "공식 졸업학점 기준을 불러오지 못했습니다. 기본 학점 관리는 계속 이용할 수 있습니다."
        );
      }

      setLoading(false);
    }

    initializeApp();

    return () => {
      cancelled = true;
    };
  }, []);

  // 공휴일 API
  useEffect(() => {
    let cancelled = false;

    getTodayHoliday()
      .then((holiday) => {
        if (!cancelled) {
          setTodayHoliday(holiday);
          setHolidayError(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHolidayError(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // 학생 정보 자동 저장
  useEffect(() => {
    if (profileConfigured) {
      saveProfile(profile);
    }
  }, [profile, profileConfigured]);

  // 시간표 자동 저장
  useEffect(() => {
    savePlan("A", planA);
  }, [planA]);

  useEffect(() => {
    savePlan("B", planB);
  }, [planB]);

  // 선택한 플랜 자동 저장
  useEffect(() => {
    saveActivePlan(activePlan);
  }, [activePlan]);

  // 안내 메시지 자동 닫기
  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(
      () => setNotice(""),
      4000
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [notice]);

  // 최초 학생 정보 설정 완료
  function handleProfileSetup(
    updated: StudentProfile
  ) {
    saveProfile(updated);
    completeProfileSetup();

    setProfile(updated);
    setProfileConfigured(true);
    setCurrentPage("dashboard");

    setNotice(
      `${updated.admissionYear}학번 ${updated.grade}학년 학생 정보가 설정되었습니다.`
    );
  }

  // 메뉴 이동
  function navigate(page: Page) {
    if (
      currentPage === "rehearsal" &&
      page !== "rehearsal"
    ) {
      const confirmed = window.confirm(
        "리허설 화면을 벗어나면 저장하지 않은 연습 내용이 사라질 수 있습니다. 이동하시겠습니까?"
      );

      if (!confirmed) return;
    }

    setCurrentPage(page);
    setNotice("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // PLAN A/B 변경
  function changePlan(plan: PlanType) {
    setActivePlan(plan);

    setNotice(
      `PLAN ${plan}으로 전환했습니다.`
    );
  }

  // 현재 플랜 수정
  function updateCurrentPlan(
    updated: Course[]
  ) {
    if (activePlan === "A") {
      setPlanA(updated);
    } else {
      setPlanB(updated);
    }
  }

  // 강의 추가
  function addCourse(course: Course) {
    const duplicate =
      selectedCourses.some(
        (item) =>
          item.id === course.id ||
          item.code === course.code
      );

    if (duplicate) {
      setNotice(
        "이미 선택한 교과목입니다."
      );

      return;
    }

    const conflicts = findConflicts(
      course,
      selectedCourses
    );

    if (conflicts.length > 0) {
      setNotice(
        "수업시간이 겹치는 강의가 있습니다."
      );

      return;
    }

    if (
      getTotalCredits(selectedCourses) +
        course.credits >
      maxCredits
    ) {
      setNotice(
        `최대 신청 가능 학점인 ${maxCredits}학점을 초과합니다.`
      );

      return;
    }

    updateCurrentPlan([
      ...selectedCourses,
      course,
    ]);
  }

  // 강의 삭제
  function removeCourse(
    courseId: string
  ) {
    const updated =
      selectedCourses.filter(
        (course) =>
          course.id !== courseId
      );

    updateCurrentPlan(updated);
  }

  // 현재 시간표 초기화
  function resetCurrentPlan() {
    updateCurrentPlan([]);

    setNotice(
      `PLAN ${activePlan}을 초기화했습니다.`
    );
  }

  // 다른 플랜으로 복사
  function copyCurrentPlan() {
    if (activePlan === "A") {
      setPlanB([...planA]);

      setNotice(
        "PLAN A를 PLAN B로 복사했습니다."
      );
    } else {
      setPlanA([...planB]);

      setNotice(
        "PLAN B를 PLAN A로 복사했습니다."
      );
    }
  }

  // 학생 정보 수정
  function updateProfile(
    updated: StudentProfile
  ) {
    setProfile(updated);
  }

  // 수강신청 연습 기록 저장
  function handleSaveRecord(
    record: PracticeRecord
  ) {
    const updated =
      savePracticeRecord(record);

    setHistory(updated);

    setNotice(
      "수강신청 연습 기록이 저장되었습니다."
    );
  }

  // 개별 기록 삭제
  function handleDeleteRecord(
    id: string
  ) {
    const updated =
      deletePracticeRecord(id);

    setHistory(updated);

    setNotice(
      "연습 기록을 삭제했습니다."
    );
  }

  // 전체 기록 삭제
  function handleClearHistory() {
    clearHistory();
    setHistory([]);

    setNotice(
      "모든 연습 기록을 삭제했습니다."
    );
  }

  // 현재 메뉴에 맞는 화면 표시
  function renderPage() {
    switch (currentPage) {
      case "dashboard":
        return (
          <Dashboard
            courses={courses}
            selectedCourses={selectedCourses}
            activePlan={activePlan}
            maxCredits={maxCredits}
            earnedCredits={
              profile.totalEarnedCredits
            }
            graduationTarget={graduationTarget}
            history={history}
            onNavigate={navigate}
          />
        );

      case "courses":
        return (
          <CourseSearch
            courses={courses}
            selectedCourses={selectedCourses}
            activePlan={activePlan}
            maxCredits={maxCredits}
            onAddCourse={addCourse}
            onRemoveCourse={removeCourse}
            onChangePlan={changePlan}
          />
        );

      case "timetable":
        return (
          <Timetable
            selectedCourses={selectedCourses}
            planA={planA}
            planB={planB}
            activePlan={activePlan}
            maxCredits={maxCredits}
            onChangePlan={changePlan}
            onRemoveCourse={removeCourse}
            onClearPlan={resetCurrentPlan}
            onCopyPlan={copyCurrentPlan}
            onNavigate={navigate}
          />
        );

      case "credits":
        return (
          <CreditManager
            profile={profile}
            rules={rules}
            selectedCourses={selectedCourses}
            onUpdateProfile={updateProfile}
            onNavigate={navigate}
          />
        );

      case "recommendations":
        return (
          <Recommendations
            courses={courses}
            profile={profile}
            rules={rules}
            selectedCourses={selectedCourses}
            activePlan={activePlan}
            onAddCourse={addCourse}
            onNavigate={navigate}
          />
        );

      case "rehearsal":
        return (
          <Rehearsal
            courses={courses}
            planA={planA}
            planB={planB}
            activePlan={activePlan}
            profile={profile}
            onSaveRecord={handleSaveRecord}
            onNavigate={navigate}
          />
        );

      case "history":
        return (
          <PracticeHistory
            history={history}
            onDeleteRecord={handleDeleteRecord}
            onClearHistory={handleClearHistory}
            onNavigate={navigate}
          />
        );

      default:
        return null;
    }
  }

  // 최초 접속 시 학생 정보 설정 화면
  if (!profileConfigured) {
    return (
      <StudentSetup
        profile={profile}
        onComplete={handleProfileSetup}
      />
    );
  }

  return (
    <div className="app-shell">

      {/* 상단 메뉴 */}
      <Header
        currentPage={currentPage}
        onNavigate={navigate}
      />

      {/* 전체 콘텐츠 */}
      <main className="app-main">

        {/* 로딩 화면 */}
        {loading ? (
          <div className="app-loading">
            <LoaderCircle
              size={45}
              className="loading-spinner"
            />

            <h2>
              HANNAM COURSE FIT
            </h2>

            <p>
              강의 및 학점 정보를
              불러오고 있습니다.
            </p>
          </div>
        ) : (
          <>

            {/* 강의 데이터 오류 */}
            {courseError && (
              <section className="app-error">
                <AlertTriangle size={23} />

                <div>
                  <strong>
                    강의 데이터 확인 필요
                  </strong>

                  <p>{courseError}</p>
                </div>

                <button
                  onClick={() =>
                    window.location.reload()
                  }
                >
                  <RefreshCw size={17} />
                  다시 불러오기
                </button>
              </section>
            )}

            {/* 졸업 기준 오류 */}
            {rulesError && (
              <section className="app-error">
                <AlertTriangle size={23} />

                <div>
                  <strong>
                    학점 기준 확인 필요
                  </strong>

                  <p>{rulesError}</p>
                </div>
              </section>
            )}

            {/* 현재 학생 정보 */}
            <section
              className="plan-summary-card"
              style={{
                marginBottom: 22,
                padding: "15px 22px",
              }}
            >
              <div>
                <strong>
                  경영정보학과
                  {" "}
                  {profile.admissionYear}학번
                  {" · "}
                  {profile.grade}학년
                </strong>

                <p
                  style={{
                    color: "#758095",
                    fontSize: 12,
                  }}
                >
                  개인별 신청 가능 학점:
                  {" "}
                  {profile.maxCredits}학점
                </p>
              </div>

              <button
                className="secondary-button"
                onClick={() =>
                  navigate("credits")
                }
              >
                학생 정보 수정
              </button>
            </section>

            {/* 공식 기준 미등록 학번 안내 */}
            {currentPage === "dashboard" &&
              rules &&
              !supportedAdmissionYear && (
                <section
                  className="dashboard-notice"
                  style={{ marginBottom: 20 }}
                >
                  <Info size={20} />

                  <div>
                    <strong>
                      입학연도별 졸업 기준 안내
                    </strong>

                    <p>
                      {profile.admissionYear}학번의
                      공식 졸업 기준은 아직 등록되지
                      않았습니다. 학점 관리,
                      시간표 구성, 강의 추천,
                      수강신청 리허설은 계속
                      이용할 수 있습니다.
                    </p>
                  </div>
                </section>
              )}

            {/* 공휴일 안내 */}
            {currentPage === "dashboard" &&
              todayHoliday && (
                <section className="holiday-banner">
                  <CalendarDays size={22} />

                  <div>
                    <strong>
                      오늘은
                      {" "}{todayHoliday.name}
                      입니다.
                    </strong>

                    <p>{todayHoliday.date}</p>
                  </div>
                </section>
              )}

            {/* 공휴일 API 상태 */}
            {currentPage === "dashboard" &&
              holidayError && (
                <div className="api-status-note">
                  <Info size={16} />

                  <span>
                    공휴일 정보 API 연결 전
                    또는 조회 불가 상태
                  </span>
                </div>
              )}

            {/* 선택한 메뉴 화면 */}
            {renderPage()}
          </>
        )}
      </main>

      {/* 알림 메시지 */}
      {notice && (
        <div
          className="app-toast"
          role="status"
        >
          <Info size={20} />
          <span>{notice}</span>

          <button
            aria-label="알림 닫기"
            onClick={() => setNotice("")}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}


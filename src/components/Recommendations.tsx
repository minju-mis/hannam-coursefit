
import { useMemo, useState } from "react";

import {
  Sparkles,
  GraduationCap,
  BookOpen,
  Target,
  Clock3,
  UserRound,
  CalendarDays,
  AlertTriangle,
  CheckCircle2,
  Plus,
  ArrowUpRight,
  ShieldCheck,
  Filter,
  Info,
} from "lucide-react";

import type {
  Course,
  StudentProfile,
  PlanType,
  Page,
} from "../types";

import type {
  GraduationRules,
} from "../services/graduationApi";

import {
  findConflicts,
  getTotalCredits,
  getCreditBreakdown,
} from "../utils/scheduleUtils";

interface RecommendationsProps {
  courses: Course[];
  profile: StudentProfile;
  rules: GraduationRules | null;
  selectedCourses: Course[];
  activePlan: PlanType;
  onAddCourse: (course: Course) => void;
  onNavigate: (page: Page) => void;
}

interface RecommendedCourse {
  course: Course;
  score: number;
  reasons: string[];
  conflicts: Course[];
  exceedsCredits: boolean;
  duplicate: boolean;
}

export default function Recommendations({
  courses,
  profile,
  rules,
  selectedCourses,
  activePlan,
  onAddCourse,
  onNavigate,
}: RecommendationsProps) {
  const [filter, setFilter] = useState("all");
  const [onlyAvailable, setOnlyAvailable] =
    useState(false);

  const [message, setMessage] = useState("");

  const plannedCredits =
    getTotalCredits(selectedCourses);

  const availableCredits = Math.max(
    0,
    profile.maxCredits - plannedCredits
  );

  const supportedYear =
    rules !== null &&
    profile.admissionYear ===
      rules.graduation.supportedAdmissionYear;

  const graduation =
    supportedYear ? rules.graduation : null;

  const newCourses = selectedCourses.filter(
    (course) =>
      !profile.completedCourses.includes(course.name)
  );

  const breakdown =
    getCreditBreakdown(newCourses);

  const earnedGeneralCredits =
    profile.generalRequiredCredits +
    profile.generalElectiveCredits +
    profile.balancedGeneralCredits;

  const plannedGeneralCredits =
    breakdown.generalRequired +
    breakdown.generalElective +
    breakdown.balancedGeneral +
    breakdown.generalOther;

  const missingGeneral = graduation
    ? Math.max(
        0,
        graduation.generalEducationCredits -
          earnedGeneralCredits -
          plannedGeneralCredits
      )
    : null;

  const missingBalanced = graduation
    ? Math.max(
        0,
        graduation.balancedGeneralCredits -
          profile.balancedGeneralCredits -
          breakdown.balancedGeneral
      )
    : null;

  const missingMajorRequired = (
    graduation?.majorRequiredCredits != null
  )
    ? Math.max(
        0,
        graduation.majorRequiredCredits -
          profile.majorRequiredCredits -
          breakdown.majorRequired
      )
    : null;

  const missingMajorElective = (
    graduation?.majorElectiveCredits != null
  )
    ? Math.max(
        0,
        graduation.majorElectiveCredits -
          profile.majorElectiveCredits -
          breakdown.majorElective
      )
    : null;

  const missingDepartmentBasic = (
    graduation?.departmentBasicCredits != null
  )
    ? Math.max(
        0,
        graduation.departmentBasicCredits -
          profile.departmentBasicCredits -
          breakdown.departmentBasic
      )
    : null;

  const missingTotal = graduation
    ? Math.max(
        0,
        graduation.totalCredits -
          profile.totalEarnedCredits -
          getTotalCredits(newCourses)
      )
    : null;

  // 학생별 강의 추천 점수 계산
  const recommendations = useMemo(() => {
    const result: RecommendedCourse[] = [];

    courses.forEach((course) => {
      // 이미 이수한 과목 제외
      if (
        profile.completedCourses.includes(
          course.name
        )
      ) {
        return;
      }

      // 이미 선택한 분반 제외
      if (
        selectedCourses.some(
          (item) => item.id === course.id
        )
      ) {
        return;
      }

      let score = 0;
      const reasons: string[] = [];

      // 현재 학년과 일치하는 강의
      if (course.grade === profile.grade) {
        score += 20;
        reasons.push("현재 학년 개설 강의");
      }

      // 경영정보학과 전공 강의
      if (
        course.department === "경영정보학과"
      ) {
        score += 10;
        reasons.push("소속 학과 개설 강의");
      }

      // 공식 필수 교과목 확인
      if (
        supportedYear &&
        rules?.requiredCourses.some(
          (required) =>
            required.name === course.name &&
            required.required &&
            !required.requiredCount
        )
      ) {
        score += 60;
        reasons.push("필수 교과목 이수 확인 필요");
      }

      // 학부기초 추천
      if (
        course.category === "학부기초" &&
        missingDepartmentBasic !== null &&
        missingDepartmentBasic > 0
      ) {
        score += 40;
        reasons.push("부족한 학부기초 학점 보완");
      }

      // 전공필수 추천
      if (
        course.category === "전공필수"
      ) {
        score += 25;
        reasons.push("전공필수 교과목");

        if (
          missingMajorRequired !== null &&
          missingMajorRequired > 0
        ) {
          score += 30;
          reasons.push("부족한 전공필수 학점 보완");
        }
      }

      // 전공선택 추천
      if (
        course.category === "전공선택" &&
        missingMajorElective !== null &&
        missingMajorElective > 0
      ) {
        score += 30;
        reasons.push("부족한 전공선택 학점 보완");
      }

      // 교양학점 보완
      const isGeneral = [
        "교양필수",
        "교양선택",
        "균형교양",
        "일반교양",
      ].includes(course.category);

      if (
        isGeneral &&
        missingGeneral !== null &&
        missingGeneral > 0
      ) {
        score += 25;
        reasons.push("부족한 교양학점 보완");
      }

      // 균형교양 부족 학점 보완
      if (
        course.category === "균형교양" &&
        missingBalanced !== null &&
        missingBalanced > 0
      ) {
        score += 35;
        reasons.push("균형교양 부족 학점 보완");
      }

      // 미이수 균형교양 영역 추천
      if (
        supportedYear &&
        course.balancedArea &&
        rules?.balancedGeneralAreas.includes(
          course.balancedArea
        ) &&
        profile.completedBalancedAreas.length <
          rules.graduation.minimumBalancedAreas &&
        !profile.completedBalancedAreas.includes(
          course.balancedArea
        ) &&
        !selectedCourses.some(
          (item) =>
            item.balancedArea === course.balancedArea
        )
      ) {
        score += 25;
        reasons.push("미이수 균형교양 영역 보완");
      }

      const conflicts = findConflicts(
        course,
        selectedCourses
      );

      const exceedsCredits =
        plannedCredits + course.credits >
        profile.maxCredits;

      const duplicate = selectedCourses.some(
        (item) => item.code === course.code
      );

      // 시간표 충돌 여부
      if (
        conflicts.length === 0 &&
        course.schedule.length > 0
      ) {
        score += 15;
        reasons.push("현재 시간표와 충돌 없음");
      }

      if (conflicts.length > 0) {
        score -= 35;
      }

      // 추가 신청 가능 학점 검사
      if (!exceedsCredits) {
        score += 10;
      } else {
        score -= 30;
      }

      if (duplicate) {
        score -= 50;
      }

      result.push({
        course,
        score,
        reasons,
        conflicts,
        exceedsCredits,
        duplicate,
      });
    });

    return result.sort(
      (a, b) => b.score - a.score
    );
  }, [
    courses,
    profile,
    rules,
    selectedCourses,
    supportedYear,
    plannedCredits,
    missingDepartmentBasic,
    missingMajorRequired,
    missingMajorElective,
    missingGeneral,
    missingBalanced,
  ]);

  const filteredRecommendations =
    recommendations.filter((item) => {
      const category = item.course.category;

      const matchesFilter =
        filter === "all" ||
        (
          filter === "major" &&
          [
            "학부기초",
            "전공필수",
            "전공선택",
          ].includes(category)
        ) ||
        (
          filter === "general" &&
          [
            "교양필수",
            "교양선택",
            "균형교양",
            "일반교양",
          ].includes(category)
        ) ||
        (
          filter === "required" &&
          (
            category === "전공필수" ||
            category === "교양필수"
          )
        );

      const matchesAvailable =
        !onlyAvailable ||
        (
          item.conflicts.length === 0 &&
          !item.exceedsCredits &&
          !item.duplicate
        );

      return matchesFilter && matchesAvailable;
    });

  function handleAdd(
    recommendation: RecommendedCourse
  ) {
    const course = recommendation.course;

    if (recommendation.duplicate) {
      setMessage(
        "동일 교과목의 다른 분반이 이미 선택되어 있습니다."
      );
      return;
    }

    if (
      recommendation.conflicts.length > 0
    ) {
      setMessage(
        `${recommendation.conflicts
          .map((item) => item.name)
          .join(", ")} 강의와 시간이 겹칩니다.`
      );
      return;
    }

    if (recommendation.exceedsCredits) {
      setMessage(
        "최대 신청 가능 학점을 초과합니다."
      );
      return;
    }

    onAddCourse(course);

    setMessage(
      `${course.name} 강의를 PLAN ${activePlan}에 추가했습니다.`
    );
  }

  return (
    <div className="recommendations-page">

      {/* 페이지 제목 */}
      <section className="page-title-section">
        <span className="page-eyebrow">
          PERSONALIZED COURSE GUIDE
        </span>

        <h1>나에게 필요한 강의 추천</h1>

        <p>
          현재 학점과 이수 현황을 분석하여
          나에게 필요한 강의를 추천합니다.
        </p>
      </section>

      {/* 맞춤형 추천 배너 */}
      <section className="recommendation-hero">
        <div>
          <span>SMART COURSE PLANNING</span>

          <h2>
            무슨 과목을 신청해야 할지
            고민되시나요?
          </h2>

          <p>
            경영정보학과 {profile.admissionYear}
            학번 · {profile.grade}학년의
            학점 정보를 바탕으로 수강 계획을
            구성해 보세요.
          </p>
        </div>

        <Sparkles size={65} />
      </section>

      {!supportedYear && (
        <section className="dashboard-notice">
          <AlertTriangle size={22} />

          <div>
            <strong>
              입학연도별 기준 확인 필요
            </strong>

            <p>
              현재 입학연도의 공식 학점 기준이
              등록되지 않았습니다. 학년, 학과,
              이수구분 및 시간표를 중심으로
              강의를 추천합니다.
            </p>
          </div>
        </section>
      )}

      {/* 학점 분석 */}
      <section className="credit-summary-grid">
        <article className="stat-card">
          <div className="stat-icon lavender">
            <GraduationCap size={24} />
          </div>

          <span className="stat-label">
            이번 학기 이수 후 부족 학점
          </span>

          <div className="stat-value">
            {missingTotal ?? "-"}
            <span>학점</span>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon mint">
            <BookOpen size={24} />
          </div>

          <span className="stat-label">
            예상 부족 교양학점
          </span>

          <div className="stat-value">
            {missingGeneral ?? "-"}
            <span>학점</span>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon blue">
            <Target size={24} />
          </div>

          <span className="stat-label">
            예상 부족 균형교양
          </span>

          <div className="stat-value">
            {missingBalanced ?? "-"}
            <span>학점</span>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon peach">
            <CalendarDays size={24} />
          </div>

          <span className="stat-label">
            추가 신청 가능 학점
          </span>

          <div className="stat-value">
            {availableCredits}
            <span>학점</span>
          </div>
        </article>
      </section>

      {/* 추천 기준 설명 */}
      <section className="recommendation-guide">
        <div className="section-heading">
          <div className="section-icon">
            <ShieldCheck size={24} />
          </div>

          <div>
            <h3>맞춤 강의 추천 기준</h3>
            <p>HOW WE RECOMMEND</p>
          </div>
        </div>

        <div className="recommendation-guide-grid">
          {[
            "필수 교과목 및 부족 학점",
            "현재 학년과 소속 학과",
            "시간표 충돌 여부",
            "추가 신청 가능 학점",
          ].map((item) => (
            <div key={item}>
              <CheckCircle2 size={19} />
              <span>{item}</span>
            </div>
          ))}
        </div>

        <p className="credit-notice">
          이수 완료한 교과목을 학점 관리에서
          정확하게 입력해야 추천 결과가
          더 정확해집니다.
        </p>

        <button
          className="detail-link"
          onClick={() => onNavigate("credits")}
        >
          나의 학점 정보 수정
          <ArrowUpRight size={17} />
        </button>
      </section>

      {/* 추천 필터 */}
      <section className="recommendation-filter">
        <div className="section-heading">
          <div className="section-icon">
            <Filter size={22} />
          </div>

          <div>
            <h3>추천 강의 목록</h3>
            <p>
              총 {filteredRecommendations.length}
              개 강의
            </p>
          </div>
        </div>

        <div className="recommendation-tabs">
          {[
            { id: "all", label: "전체 추천" },
            { id: "major", label: "전공 강의" },
            { id: "general", label: "교양 강의" },
            { id: "required", label: "필수 강의" },
          ].map((item) => (
            <button
              key={item.id}
              className={
                filter === item.id ? "active" : ""
              }
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(event) =>
              setOnlyAvailable(event.target.checked)
            }
          />

          현재 시간표에 추가 가능한 강의만 보기
        </label>
      </section>

      {/* 안내 메시지 */}
      {message && (
        <div className="course-message" role="status">
          <Info size={18} />
          <span>{message}</span>

          <button
            aria-label="안내 닫기"
            onClick={() => setMessage("")}
          >
            ×
          </button>
        </div>
      )}

      {/* 추천 강의 카드 */}
      <section className="recommendation-grid">
        {filteredRecommendations.map(
          (item, index) => {
            const course = item.course;

            const available =
              item.conflicts.length === 0 &&
              !item.exceedsCredits &&
              !item.duplicate;

            return (
              <article
                className="recommendation-card"
                key={course.id}
              >
                <div className="recommendation-card-top">
                  <span className="recommendation-rank">
                    추천 {index + 1}순위
                  </span>

                  <span className="course-badge">
                    {course.category}
                  </span>
                </div>

                <div className="recommendation-priority">
                  <Sparkles size={19} />

                  {item.score >= 75
                    ? "우선 검토 추천"
                    : item.score >= 40
                      ? "추천 강의"
                      : "추가 검토 강의"}
                </div>

                <h3>{course.name}</h3>

                <p className="course-code">
                  {course.code}
                  {course.section
                    ? ` · ${course.section}분반`
                    : ""}
                </p>

                <div className="course-details">
                  <div>
                    <UserRound size={17} />
                    {course.professor || "미정"} 교수
                  </div>

                  <div>
                    <BookOpen size={17} />
                    {course.credits}학점
                  </div>

                  <div>
                    <GraduationCap size={17} />
                    {course.grade > 0
                      ? `${course.grade}학년`
                      : "전체 학년"}
                  </div>

                  <div className="course-time">
                    <Clock3 size={17} />

                    <span>
                      {course.schedule.length > 0
                        ? course.schedule
                            .map(
                              (time) =>
                                `${time.day} ${time.startTime}~${time.endTime}`
                            )
                            .join(" / ")
                        : "수업시간 미정"}
                    </span>
                  </div>
                </div>

                {/* 추천 근거 */}
                <div className="recommendation-reasons">
                  <h4>이 강의를 추천하는 이유</h4>

                  {item.reasons.length > 0
                    ? item.reasons.map((reason) => (
                        <div key={reason}>
                          <CheckCircle2 size={15} />
                          {reason}
                        </div>
                      ))
                    : (
                        <p>추가 수강 검토 가능 과목</p>
                      )}
                </div>

                {item.conflicts.length > 0 && (
                  <div className="conflict-warning">
                    <AlertTriangle size={16} />

                    <span>
                      {item.conflicts
                        .map((c) => c.name)
                        .join(", ")}
                      {" "}강의와 시간 충돌
                    </span>
                  </div>
                )}

                {item.exceedsCredits && (
                  <div className="conflict-warning">
                    <AlertTriangle size={16} />
                    신청 가능 학점 초과
                  </div>
                )}

                {item.duplicate && (
                  <div className="conflict-warning">
                    <AlertTriangle size={16} />
                    동일 교과목 다른 분반 선택됨
                  </div>
                )}

                <button
                  className="add-course-button"
                  disabled={!available}
                  onClick={() => handleAdd(item)}
                >
                  <Plus size={18} />

                  {available
                    ? `PLAN ${activePlan}에 추가`
                    : "현재 시간표에 추가 불가"}
                </button>
              </article>
            );
          }
        )}
      </section>

      {filteredRecommendations.length === 0 && (
        <div className="empty-state">
          <Sparkles size={42} />

          <h3>추천 조건에 맞는 강의가 없습니다.</h3>

          <p>
            필터를 변경하거나 전체 강의
            목록을 확인해 주세요.
          </p>

          <button
            onClick={() => onNavigate("courses")}
          >
            전체 강의 검색
          </button>
        </div>
      )}

      {/* 시간표 이동 */}
      <section className="timetable-next-step">
        <div>
          <h3>추천 강의를 선택하셨나요?</h3>

          <p>
            나의 시간표에서 선택한 강의와
            신청 학점을 확인하세요.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => onNavigate("timetable")}
        >
          나의 시간표 확인
          <ArrowUpRight size={18} />
        </button>
      </section>

      {/* 추천 기능 안내 */}
      <section className="dashboard-notice">
        <Info size={21} />

        <div>
          <strong>강의 추천 이용 안내</strong>

          <p>
            추천 결과는 입력한 학점 정보와
            공개 강의 데이터를 기반으로 한
            규칙 기반 추천입니다.
            실제 수강 자격, 선수과목,
            전공별 이수 요건 및 졸업 가능 여부는
            학교에서 별도로 확인해야 합니다.
          </p>
        </div>
      </section>
    </div>
  );
}

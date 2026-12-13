
import {
  CalendarDays,
  Clock3,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  GraduationCap,
  ArrowUpRight,
  Copy,
  RotateCcw,
} from "lucide-react";

import type {
  Course,
  Day,
  Page,
  PlanType,
} from "../types";

import {
  getTotalCredits,
  getAllConflicts,
  getCreditBreakdown,
  timeToMinutes,
} from "../utils/scheduleUtils";

interface TimetableProps {
  selectedCourses: Course[];
  planA: Course[];
  planB: Course[];
  activePlan: PlanType;
  maxCredits: number;
  onChangePlan: (plan: PlanType) => void;
  onRemoveCourse: (courseId: string) => void;
  onClearPlan: () => void;
  onCopyPlan: () => void;
  onNavigate: (page: Page) => void;
}

const DAYS: Day[] = [
  "월", "화", "수", "목", "금",
];

const START_HOUR = 8;
const END_HOUR = 23;
const HOUR_HEIGHT = 60;

const COLORS = [
  "#E8E2F6",
  "#D9EEE6",
  "#DDE8F7",
  "#F8E5D6",
  "#F2DDE8",
  "#E8EDCE",
  "#DCE8EE",
  "#E6E0D9",
];

export default function Timetable({
  selectedCourses,
  planA,
  planB,
  activePlan,
  maxCredits,
  onChangePlan,
  onRemoveCourse,
  onClearPlan,
  onCopyPlan,
  onNavigate,
}: TimetableProps) {
  const totalCredits =
    getTotalCredits(selectedCourses);

  const conflicts =
    getAllConflicts(selectedCourses);

  const breakdown =
    getCreditBreakdown(selectedCourses);

  const conflictIds = new Set(
    conflicts.flatMap((item) => [
      item.first.id,
      item.second.id,
    ])
  );

  const hours = Array.from(
    { length: END_HOUR - START_HOUR },
    (_, index) => START_HOUR + index
  );

  const timetableHeight =
    hours.length * HOUR_HEIGHT;

  const creditItems = [
    {
      label: "학부기초",
      value: breakdown.departmentBasic,
    },
    {
      label: "전공필수",
      value: breakdown.majorRequired,
    },
    {
      label: "전공선택",
      value: breakdown.majorElective,
    },
    {
      label: "교양필수",
      value: breakdown.generalRequired,
    },
    {
      label: "교양선택",
      value: breakdown.generalElective,
    },
    {
      label: "균형교양",
      value: breakdown.balancedGeneral,
    },
    {
      label: "일반교양",
      value: breakdown.generalOther,
    },
    {
      label: "일반선택",
      value: breakdown.other,
    },
  ];

  function getCourseColor(index: number) {
    return COLORS[index % COLORS.length];
  }

  function handleClear() {
    if (
      window.confirm(
        `PLAN ${activePlan}의 모든 강의를 삭제하시겠습니까?`
      )
    ) {
      onClearPlan();
    }
  }

  function handleCopy() {
    const target =
      activePlan === "A" ? "B" : "A";

    if (
      window.confirm(
        `PLAN ${activePlan}을 PLAN ${target}에 복사하시겠습니까? 기존 PLAN ${target} 내용은 교체됩니다.`
      )
    ) {
      onCopyPlan();
    }
  }

  return (
    <div className="timetable-page">

      {/* 페이지 제목 */}
      <section className="page-title-section">
        <span className="page-eyebrow">
          MY COURSE PLAN
        </span>

        <h1>나의 시간표</h1>

        <p>
          나만의 수강 계획을 구성하고
          대체 시간표까지 미리 준비하세요.
        </p>
      </section>

      {/* Plan A / Plan B */}
      <section className="timetable-plan-grid">
        <button
          className={
            activePlan === "A"
              ? "timetable-plan-card active"
              : "timetable-plan-card"
          }
          onClick={() => onChangePlan("A")}
        >
          <span>PRIMARY PLAN</span>
          <h2>PLAN A</h2>
          <p>가장 우선적으로 신청할 시간표</p>

          <strong>
            {planA.length}과목 ·
            {" "}{getTotalCredits(planA)}학점
          </strong>
        </button>

        <button
          className={
            activePlan === "B"
              ? "timetable-plan-card active"
              : "timetable-plan-card"
          }
          onClick={() => onChangePlan("B")}
        >
          <span>ALTERNATIVE PLAN</span>
          <h2>PLAN B</h2>
          <p>수강신청 실패에 대비한 대체 시간표</p>

          <strong>
            {planB.length}과목 ·
            {" "}{getTotalCredits(planB)}학점
          </strong>
        </button>
      </section>

      {/* 시간표 요약 */}
      <section className="timetable-summary">
        <article className="stat-card">
          <div className="stat-icon lavender">
            <BookOpen size={23} />
          </div>

          <span className="stat-label">
            선택한 강의
          </span>

          <div className="stat-value">
            {selectedCourses.length}
            <span>과목</span>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon mint">
            <GraduationCap size={23} />
          </div>

          <span className="stat-label">
            신청 예정 학점
          </span>

          <div className="stat-value">
            {totalCredits}
            <span> / {maxCredits}학점</span>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon blue">
            <CheckCircle2 size={23} />
          </div>

          <span className="stat-label">
            추가 신청 가능 학점
          </span>

          <div className="stat-value">
            {Math.max(0, maxCredits - totalCredits)}
            <span>학점</span>
          </div>
        </article>

        <article className="stat-card">
          <div
            className={
              conflicts.length > 0
                ? "stat-icon danger"
                : "stat-icon peach"
            }
          >
            <Clock3 size={23} />
          </div>

          <span className="stat-label">
            시간표 충돌
          </span>

          <div className="stat-value">
            {conflicts.length}
            <span>건</span>
          </div>
        </article>
      </section>

      {/* 충돌 및 학점 검사 */}
      <section className="timetable-alerts">
        {conflicts.length > 0 ? (
          <div className="schedule-alert danger">
            <AlertTriangle size={22} />

            <div>
              <strong>시간표 충돌이 발생했습니다.</strong>

              {conflicts.map((item) => (
                <p
                  key={`${item.first.id}-${item.second.id}`}
                >
                  {item.first.name} ↔
                  {" "}{item.second.name}
                </p>
              ))}
            </div>
          </div>
        ) : (
          <div className="schedule-alert success">
            <CheckCircle2 size={22} />

            <div>
              <strong>
                {selectedCourses.length === 0
                  ? "아직 선택한 강의가 없습니다."
                  : "시간표 충돌이 없습니다."}
              </strong>

              <p>
                {selectedCourses.length === 0
                  ? "강의 검색에서 과목을 추가해 주세요."
                  : "현재 선택한 과목의 수업시간이 서로 겹치지 않습니다."}
              </p>
            </div>
          </div>
        )}

        {totalCredits > maxCredits && (
          <div className="schedule-alert danger">
            <AlertTriangle size={22} />

            <div>
              <strong>최대 신청 학점 초과</strong>
              <p>
                {totalCredits - maxCredits}학점을
                줄여야 합니다.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* 실제 요일별 시간표 */}
      <section className="timetable-card">
        <div className="section-heading">
          <div className="section-icon">
            <CalendarDays size={24} />
          </div>

          <div>
            <h3>PLAN {activePlan} 시간표</h3>
            <p>WEEKLY CLASS SCHEDULE</p>
          </div>
        </div>

        <div className="timetable-toolbar">
          <button
            onClick={handleCopy}
            disabled={selectedCourses.length === 0}
          >
            <Copy size={17} />
            다른 플랜으로 복사
          </button>

          <button
            onClick={handleClear}
            disabled={selectedCourses.length === 0}
          >
            <RotateCcw size={17} />
            시간표 초기화
          </button>

          <button
            className="primary-button"
            onClick={() => onNavigate("courses")}
          >
            강의 추가
            <ArrowUpRight size={17} />
          </button>
        </div>

        <div
          className="timetable-scroll"
          style={{ overflowX: "auto" }}
        >
          <div
            className="weekly-timetable"
            style={{ minWidth: 650 }}
          >
            <div
              className="timetable-days"
              style={{
                display: "grid",
                gridTemplateColumns:
                  "60px repeat(5, minmax(110px, 1fr))",
              }}
            >
              <div>시간</div>

              {DAYS.map((day) => (
                <div key={day}>
                  {day}요일
                </div>
              ))}
            </div>

            <div
              className="timetable-body"
              style={{
                display: "grid",
                gridTemplateColumns:
                  "60px repeat(5, minmax(110px, 1fr))",
              }}
            >
              {/* 시간 표시 영역 */}
              <div className="timetable-hour-column">
                {hours.map((hour) => (
                  <div
                    key={hour}
                    className="timetable-hour"
                    style={{ height: HOUR_HEIGHT }}
                  >
                    {String(hour).padStart(2, "0")}:00
                  </div>
                ))}
              </div>

              {/* 요일별 강의 배치 */}
              {DAYS.map((day) => (
                <div
                  key={day}
                  className="timetable-day-column"
                  style={{
                    position: "relative",
                    height: timetableHeight,
                  }}
                >
                  {hours.map((hour) => (
                    <div
                      key={hour}
                      className="timetable-grid-line"
                      style={{
                        height: HOUR_HEIGHT,
                      }}
                    />
                  ))}

                  {selectedCourses.map(
                    (course, courseIndex) =>
                      course.schedule
                        .filter(
                          (time) => time.day === day
                        )
                        .map((time, index) => {
                          const start =
                            timeToMinutes(
                              time.startTime
                            );

                          const end =
                            timeToMinutes(
                              time.endTime
                            );

                          const visibleStart =
                            Math.max(
                              start,
                              START_HOUR * 60
                            );

                          const visibleEnd =
                            Math.min(
                              end,
                              END_HOUR * 60
                            );

                          if (
                            visibleEnd <= visibleStart
                          ) {
                            return null;
                          }

                          const top =
                            ((visibleStart -
                              START_HOUR * 60) /
                              60) *
                            HOUR_HEIGHT;

                          const height =
                            ((visibleEnd -
                              visibleStart) /
                              60) *
                            HOUR_HEIGHT;

                          return (
                            <div
                              key={`${course.id}-${index}`}
                              className={
                                conflictIds.has(course.id)
                                  ? "timetable-course-block conflict"
                                  : "timetable-course-block"
                              }
                              style={{
                                position: "absolute",
                                top: top + 2,
                                height: Math.max(
                                  1,
                                  height - 4
                                ),
                                left: 3,
                                right: 3,
                                overflow: "hidden",
                                backgroundColor:
                                  getCourseColor(
                                    courseIndex
                                  ),
                              }}
                              title={
                                `${course.name} / ` +
                                `${time.startTime}~${time.endTime}`
                              }
                            >
                              <strong>
                                {course.name}
                              </strong>

                              <span>
                                {time.startTime}~
                                {time.endTime}
                              </span>

                              <span>
                                {course.classroom ||
                                  "강의실 미정"}
                              </span>
                            </div>
                          );
                        })
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="timetable-caption">
          한남대학교 공식 수업시간표를 기반으로
          표시됩니다. 수업시간이 미정인 강의는
          아래 선택 강의 목록에서 확인할 수 있습니다.
        </p>
      </section>

      {/* 이수구분별 학점 */}
      <section className="timetable-credit-card">
        <div className="section-heading">
          <div className="section-icon">
            <GraduationCap size={24} />
          </div>

          <div>
            <h3>이수구분별 신청 학점</h3>
            <p>CREDIT DISTRIBUTION</p>
          </div>
        </div>

        <div className="credit-distribution">
          {creditItems.map((item) => (
            <div
              className="credit-distribution-item"
              key={item.label}
            >
              <div className="credit-distribution-label">
                <span>{item.label}</span>
                <strong>{item.value}학점</strong>
              </div>

              <div className="credit-progress-track">
                <div
                  className="credit-progress-fill"
                  style={{
                    width: `${
                      totalCredits > 0
                        ? (item.value /
                            totalCredits) *
                          100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 선택 강의 목록 */}
      <section className="selected-course-section">
        <div className="section-heading">
          <div className="section-icon">
            <BookOpen size={24} />
          </div>

          <div>
            <h3>선택한 강의 목록</h3>
            <p>
              총 {selectedCourses.length}개 강의
              · {totalCredits}학점
            </p>
          </div>
        </div>

        {selectedCourses.length === 0 ? (
          <div className="empty-state">
            <CalendarDays size={45} />

            <h3>시간표가 비어 있습니다.</h3>

            <p>
              강의 검색을 통해 원하는 과목을
              시간표에 추가해 보세요.
            </p>

            <button
              onClick={() =>
                onNavigate("courses")
              }
            >
              강의 검색하기
            </button>
          </div>
        ) : (
          <div className="selected-course-list">
            {selectedCourses.map(
              (course, index) => (
                <article
                  className="selected-course-item"
                  key={course.id}
                >
                  <div
                    className="course-color-marker"
                    style={{
                      backgroundColor:
                        getCourseColor(index),
                    }}
                  />

                  <div className="selected-course-info">
                    <span className="course-badge">
                      {course.category}
                    </span>

                    <h3>{course.name}</h3>

                    <p>
                      {course.professor || "미정"} 교수
                      · {course.credits}학점
                      {course.section
                        ? ` · ${course.section}분반`
                        : ""}
                    </p>

                    <p>
                      {course.schedule.length > 0
                        ? course.schedule
                            .map(
                              (time) =>
                                `${time.day} ${time.startTime}~${time.endTime}`
                            )
                            .join(" / ")
                        : "수업시간 미정"}
                    </p>
                  </div>

                  <button
                    className="remove-course-button"
                    aria-label={
                      `${course.name} 삭제`
                    }
                    onClick={() =>
                      onRemoveCourse(course.id)
                    }
                  >
                    <Trash2 size={19} />
                  </button>
                </article>
              )
            )}
          </div>
        )}
      </section>

      {/* 다음 단계 */}
      <section className="timetable-next-step">
        <div>
          <h3>수강 계획을 완성하셨나요?</h3>

          <p>
            실제 수강신청과 유사한 환경에서
            선택한 과목의 신청을 연습해 보세요.
          </p>
        </div>

        <button
          className="primary-button"
          disabled={
            selectedCourses.length === 0 ||
            conflicts.length > 0 ||
            totalCredits > maxCredits
          }
          onClick={() => onNavigate("rehearsal")}
        >
          수강신청 리허설 시작
          <ArrowUpRight size={18} />
        </button>
      </section>
    </div>
  );
}

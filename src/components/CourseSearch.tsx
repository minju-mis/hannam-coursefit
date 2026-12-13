
import { useMemo, useState } from "react";

import {
  Search,
  SlidersHorizontal,
  BookOpen,
  GraduationCap,
  Clock3,
  MapPin,
  UserRound,
  Plus,
  Check,
  AlertTriangle,
  RotateCcw,
  CalendarDays,
  Users,
} from "lucide-react";

import type {
  Course,
  PlanType,
} from "../types";

import {
  findConflicts,
  getTotalCredits,
  getRemainingSeats,
  getEnrollmentRate,
} from "../utils/scheduleUtils";

interface CourseSearchProps {
  courses: Course[];
  selectedCourses: Course[];
  activePlan: PlanType;
  maxCredits: number;
  onAddCourse: (course: Course) => void;
  onRemoveCourse: (courseId: string) => void;
  onChangePlan: (plan: PlanType) => void;
}

export default function CourseSearch({
  courses,
  selectedCourses,
  activePlan,
  maxCredits,
  onAddCourse,
  onRemoveCourse,
  onChangePlan,
}: CourseSearchProps) {
  const [keyword, setKeyword] = useState("");
  const [department, setDepartment] = useState("전체");
  const [category, setCategory] = useState("전체");
  const [grade, setGrade] = useState("전체");
  const [day, setDay] = useState("전체");
  const [sortBy, setSortBy] = useState("default");
  const [hideConflicts, setHideConflicts] =
    useState(false);

  const [message, setMessage] = useState("");

  const totalCredits =
    getTotalCredits(selectedCourses);

  // 학과 목록 자동 생성
  const departments = [
    "전체",
    ...Array.from(
      new Set(courses.map((c) => c.department))
    ).sort(),
  ];

  // 이수구분 목록 자동 생성
  const categories = [
    "전체",
    ...Array.from(
      new Set(courses.map((c) => c.category))
    ),
  ];

  // 강의 검색 및 필터링
  const filteredCourses = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    const result = courses.filter((course) => {
      const searchableText = [
        course.name,
        course.code,
        course.professor,
        course.department,
        course.classroom,
      ]
        .join(" ")
        .toLowerCase();

      const matchesKeyword =
        searchableText.includes(search);

      const matchesDepartment =
        department === "전체" ||
        course.department === department;

      const matchesCategory =
        category === "전체" ||
        course.category === category;

      const matchesGrade =
        grade === "전체" ||
        course.grade === Number(grade);

      const matchesDay =
        day === "전체" ||
        course.schedule.some(
          (time) => time.day === day
        );

      const matchesConflict =
        !hideConflicts ||
        findConflicts(
          course,
          selectedCourses
        ).length === 0;

      return (
        matchesKeyword &&
        matchesDepartment &&
        matchesCategory &&
        matchesGrade &&
        matchesDay &&
        matchesConflict
      );
    });

    if (sortBy === "name") {
      result.sort((a, b) =>
        a.name.localeCompare(b.name, "ko")
      );
    }

    if (sortBy === "grade") {
      result.sort((a, b) => a.grade - b.grade);
    }

    if (sortBy === "credits") {
      result.sort(
        (a, b) => b.credits - a.credits
      );
    }

    if (sortBy === "competition") {
      result.sort(
        (a, b) =>
          getEnrollmentRate(b) -
          getEnrollmentRate(a)
      );
    }

    return result;
  }, [
    courses,
    keyword,
    department,
    category,
    grade,
    day,
    sortBy,
    hideConflicts,
    selectedCourses,
  ]);

  // 필터 초기화
  function resetFilters() {
    setKeyword("");
    setDepartment("전체");
    setCategory("전체");
    setGrade("전체");
    setDay("전체");
    setSortBy("default");
    setHideConflicts(false);
    setMessage("");
  }

  // 강의 추가 및 삭제
  function handleSelect(course: Course) {
    const alreadySelected =
      selectedCourses.some(
        (item) => item.id === course.id
      );

    if (alreadySelected) {
      onRemoveCourse(course.id);

      setMessage(
        `${course.name} 강의를 시간표에서 삭제했습니다.`
      );

      return;
    }

    // 동일 교과목 다른 분반 확인
    const duplicate = selectedCourses.find(
      (item) => item.code === course.code
    );

    if (duplicate) {
      setMessage(
        "동일한 교과목의 다른 분반이 이미 선택되어 있습니다."
      );
      return;
    }

    // 시간표 충돌 확인
    const conflicts = findConflicts(
      course,
      selectedCourses
    );

    if (conflicts.length > 0) {
      setMessage(
        `${conflicts
          .map((item) => item.name)
          .join(", ")} 강의와 수업시간이 겹칩니다.`
      );
      return;
    }

    // 최대 신청 가능 학점 확인
    if (
      totalCredits + course.credits >
      maxCredits
    ) {
      setMessage(
        `최대 신청 가능 학점인 ${maxCredits}학점을 초과합니다.`
      );
      return;
    }

    onAddCourse(course);

    setMessage(
      `${course.name} 강의를 PLAN ${activePlan}에 추가했습니다.`
    );
  }

  return (
    <div className="course-search-page">

      {/* 페이지 제목 */}
      <section className="page-title-section">
        <span className="page-eyebrow">
          COURSE EXPLORER
        </span>

        <h1>나에게 맞는 강의 찾기</h1>

        <p>
          한남대학교 2026학년도 2학기
          개설 강의를 탐색하고 나만의
          수강 계획을 구성하세요.
        </p>
      </section>

      {/* 현재 선택한 플랜 */}
      <section className="plan-summary-card">
        <div className="plan-summary-info">
          <div className="section-icon">
            <CalendarDays size={25} />
          </div>

          <div>
            <h3>나의 수강 계획</h3>
            <p>
              선택한 강의 {selectedCourses.length}개
              · {totalCredits}/{maxCredits}학점
            </p>
          </div>
        </div>

        <div className="plan-switch">
          <button
            className={
              activePlan === "A" ? "active" : ""
            }
            onClick={() => {
              onChangePlan("A");
              setMessage("");
            }}
          >
            PLAN A
          </button>

          <button
            className={
              activePlan === "B" ? "active" : ""
            }
            onClick={() => {
              onChangePlan("B");
              setMessage("");
            }}
          >
            PLAN B
          </button>
        </div>
      </section>

      {/* 검색 및 필터 */}
      <section className="course-filter-card">
        <div className="section-heading">
          <div className="section-icon">
            <SlidersHorizontal size={23} />
          </div>

          <div>
            <h3>강의 검색 및 상세 필터</h3>
            <p>FIND YOUR COURSES</p>
          </div>
        </div>

        <div className="course-search-input">
          <Search size={22} />

          <input
            type="search"
            placeholder="과목명, 교수명, 학수번호를 검색하세요."
            value={keyword}
            onChange={(event) =>
              setKeyword(event.target.value)
            }
          />
        </div>

        <div className="filter-grid">
          <label>
            개설 학과
            <select
              value={department}
              onChange={(event) =>
                setDepartment(event.target.value)
              }
            >
              {departments.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            이수구분
            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value)
              }
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            학년
            <select
              value={grade}
              onChange={(event) =>
                setGrade(event.target.value)
              }
            >
              {["전체", "1", "2", "3", "4"].map(
                (item) => (
                  <option key={item} value={item}>
                    {item === "전체"
                      ? item
                      : `${item}학년`}
                  </option>
                )
              )}
            </select>
          </label>

          <label>
            수업 요일
            <select
              value={day}
              onChange={(event) =>
                setDay(event.target.value)
              }
            >
              {[
                "전체", "월", "화",
                "수", "목", "금",
              ].map((item) => (
                <option key={item} value={item}>
                  {item === "전체"
                    ? item
                    : `${item}요일`}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="filter-bottom">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={hideConflicts}
              onChange={(event) =>
                setHideConflicts(
                  event.target.checked
                )
              }
            />
            시간표 충돌 강의 제외
          </label>

          <button
            className="reset-filter-button"
            onClick={resetFilters}
          >
            <RotateCcw size={16} />
            필터 초기화
          </button>
        </div>
      </section>

      {/* 안내 메시지 */}
      {message && (
        <div
          className="course-message"
          role="status"
        >
          <AlertTriangle size={18} />
          <span>{message}</span>

          <button
            onClick={() => setMessage("")}
            aria-label="안내 메시지 닫기"
          >
            ×
          </button>
        </div>
      )}

      {/* 검색 결과 제목 */}
      <section className="course-result-heading">
        <div>
          <h2>개설 강의 목록</h2>
          <p>
            총 {filteredCourses.length}개 강의
          </p>
        </div>

        <select
          value={sortBy}
          onChange={(event) =>
            setSortBy(event.target.value)
          }
          aria-label="강의 정렬"
        >
          <option value="default">
            기본 정렬
          </option>
          <option value="name">
            과목명순
          </option>
          <option value="grade">
            학년순
          </option>
          <option value="credits">
            학점 높은 순
          </option>
          <option value="competition">
            모의 경쟁률 높은 순
          </option>
        </select>
      </section>

      {/* 강의 카드 목록 */}
      <section className="course-grid">
        {filteredCourses.map((course) => {
          const selected =
            selectedCourses.some(
              (item) => item.id === course.id
            );

          const conflicts = findConflicts(
            course,
            selectedCourses
          );

          const enrollmentRate =
            getEnrollmentRate(course);

          const remaining =
            getRemainingSeats(course);

          return (
            <article
              className={
                selected
                  ? "course-card selected"
                  : "course-card"
              }
              key={course.id}
            >
              <div className="course-card-top">
                <span
                  className={
                    course.category === "전공필수"
                      ? "course-badge required"
                      : "course-badge"
                  }
                >
                  {course.category}
                </span>

                <span className="course-grade">
                  {course.grade > 0
                    ? `${course.grade}학년`
                    : "전체 학년"}
                </span>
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
                  <GraduationCap size={17} />
                  {course.department}
                </div>

                <div>
                  <BookOpen size={17} />
                  {course.credits}학점
                </div>

                <div>
                  <MapPin size={17} />
                  {course.classroom || "미정"}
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

              {/* 모의 경쟁 정보 */}
              <div className="competition-section">
                <div className="competition-heading">
                  <span>
                    <Users size={16} />
                    모의 신청 현황
                  </span>

                  <strong>
                    {enrollmentRate}%
                  </strong>
                </div>

                <div className="competition-track">
                  <div
                    className={
                      enrollmentRate >= 90
                        ? "competition-fill high"
                        : "competition-fill"
                    }
                    style={{
                      width: `${Math.min(
                        100,
                        enrollmentRate
                      )}%`,
                    }}
                  />
                </div>

                <div className="competition-caption">
                  <span>
                    {course.enrolled}/
                    {course.capacity}명
                  </span>

                  <span>잔여 {remaining}석</span>
                </div>
              </div>

              {!selected &&
                conflicts.length > 0 && (
                  <div className="conflict-warning">
                    <AlertTriangle size={16} />
                    선택한 강의와 시간 충돌
                  </div>
                )}

              <button
                className={
                  selected
                    ? "add-course-button added"
                    : "add-course-button"
                }
                onClick={() =>
                  handleSelect(course)
                }
              >
                {selected ? (
                  <>
                    <Check size={18} />
                    시간표 추가 완료 · 삭제
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    PLAN {activePlan}에 추가
                  </>
                )}
              </button>
            </article>
          );
        })}
      </section>

      {/* 검색 결과 없음 */}
      {filteredCourses.length === 0 && (
        <div className="empty-state">
          <Search size={45} />

          <h3>검색 결과가 없습니다.</h3>

          <p>
            다른 검색어를 입력하거나
            필터 조건을 변경해 주세요.
          </p>

          <button onClick={resetFilters}>
            검색 조건 초기화
          </button>
        </div>
      )}

      {/* 데이터 출처 */}
      <section className="dashboard-notice">
        <AlertTriangle size={20} />

        <div>
          <strong>강의 데이터 안내</strong>

          <p>
            강의 정보는 한남대학교
            2026학년도 2학기 수강편람 및
            수업시간표를 기반으로 합니다.
            신청 인원, 수강 정원 및 잔여
            좌석은 수강신청 리허설을 위한
            모의 데이터이며 실제 신청 현황과
            다릅니다.
          </p>
        </div>
      </section>
    </div>
  );
}

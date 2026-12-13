
import { useState } from "react";

import {
  GraduationCap,
  BookOpen,
  Target,
  Calculator,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Save,
  CalendarDays,
  Info,
  ArrowUpRight,
  ClipboardCheck,
  UserRound,
} from "lucide-react";

import type {
  Course,
  StudentProfile,
  Page,
} from "../types";

import type {
  GraduationRules,
} from "../services/graduationApi";

import {
  getTotalCredits,
  getCreditBreakdown,
} from "../utils/scheduleUtils";

interface CreditManagerProps {
  profile: StudentProfile;
  rules: GraduationRules | null;
  selectedCourses: Course[];
  onUpdateProfile: (
    profile: StudentProfile
  ) => void;
  onNavigate: (page: Page) => void;
}

type NumericProfileKey =
  | "admissionYear"
  | "grade"
  | "totalEarnedCredits"
  | "departmentBasicCredits"
  | "majorRequiredCredits"
  | "majorElectiveCredits"
  | "generalRequiredCredits"
  | "generalElectiveCredits"
  | "balancedGeneralCredits"
  | "otherCredits"
  | "previousGpa"
  | "savedCredits"
  | "maxCredits"
  | "chapelCount";

export default function CreditManager({
  profile,
  rules,
  selectedCourses,
  onUpdateProfile,
  onNavigate,
}: CreditManagerProps) {
  const [completedCourseInput, setCompletedCourseInput] =
    useState("");

  const [message, setMessage] =
    useState("");

  // 선택 가능한 입학연도
  const admissionYears = Array.from(
    { length: 17 },
    (_, index) => 2026 - index
  );

  // 공식 학점 기준 지원 여부
  const supportedYear =
    rules !== null &&
    profile.admissionYear ===
      rules.graduation.supportedAdmissionYear;

  const graduation =
    supportedYear && rules
      ? rules.graduation
      : null;

  // 이미 이수한 과목은 추가 취득학점에서 제외
  const newCourses =
    selectedCourses.filter(
      (course) =>
        !profile.completedCourses.includes(
          course.name
        )
    );

  const plannedCredits =
    getTotalCredits(selectedCourses);

  const additionalEarnedCredits =
    getTotalCredits(newCourses);

  const breakdown =
    getCreditBreakdown(newCourses);

  const earnedCredits =
    profile.totalEarnedCredits;

  const expectedCredits =
    earnedCredits + additionalEarnedCredits;

  const targetCredits =
    graduation?.totalCredits ?? null;

  const remainingCredits =
    targetCredits !== null
      ? Math.max(
          0,
          targetCredits - earnedCredits
        )
      : null;

  const expectedRemainingCredits =
    targetCredits !== null
      ? Math.max(
          0,
          targetCredits - expectedCredits
        )
      : null;

  const graduationProgress =
    targetCredits !== null &&
    targetCredits > 0
      ? Math.min(
          100,
          Math.round(
            earnedCredits /
            targetCredits * 100
          )
        )
      : null;

  // 교양학점 계산
  const currentGeneralCredits =
    profile.generalRequiredCredits +
    profile.generalElectiveCredits +
    profile.balancedGeneralCredits;

  const plannedGeneralCredits =
    breakdown.generalRequired +
    breakdown.generalElective +
    breakdown.balancedGeneral +
    breakdown.generalOther;

  const expectedGeneralCredits =
    currentGeneralCredits +
    plannedGeneralCredits;

  // 이수구분별 취득학점 항목
  const creditItems: {
    label: string;
    key: NumericProfileKey;
    planned: number;
    target: number | null;
  }[] = [
    {
      label: "학부기초",
      key: "departmentBasicCredits",
      planned: breakdown.departmentBasic,
      target:
        graduation?.departmentBasicCredits ??
        null,
    },
    {
      label: "전공필수",
      key: "majorRequiredCredits",
      planned: breakdown.majorRequired,
      target:
        graduation?.majorRequiredCredits ??
        null,
    },
    {
      label: "전공선택",
      key: "majorElectiveCredits",
      planned: breakdown.majorElective,
      target:
        graduation?.majorElectiveCredits ??
        null,
    },
    {
      label: "교양필수",
      key: "generalRequiredCredits",
      planned: breakdown.generalRequired,
      target: null,
    },
    {
      label: "교양선택 및 일반교양",
      key: "generalElectiveCredits",
      planned:
        breakdown.generalElective +
        breakdown.generalOther,
      target: null,
    },
    {
      label: "균형교양",
      key: "balancedGeneralCredits",
      planned: breakdown.balancedGeneral,
      target:
        graduation?.balancedGeneralCredits ??
        null,
    },
    {
      label: "기타 이수학점",
      key: "otherCredits",
      planned: breakdown.other,
      target: null,
    },
  ];

  const categoryCreditSum =
    creditItems.reduce(
      (sum, item) =>
        sum + Number(profile[item.key]),
      0
    );

  const availableRegistrationCredits =
    Math.max(
      0,
      profile.maxCredits - plannedCredits
    );

  // 공식 기준이 등록된 경우에만
  // 신청 가능 학점 참고값 계산
  const calculatedMaxCredits =
    supportedYear && rules
      ? (
          profile.previousGpa >=
          rules.registration.excellentStudentGpa

            ? rules.registration.excellentStudentMaxCredits
            : rules.registration.defaultMaxCredits
        ) +
        Math.min(
          profile.savedCredits,
          rules.registration.creditSaveMaximum
        )
      : null;

  // 공식 필수 이수과목
  const requiredCourses =
    supportedYear && rules
      ? rules.requiredCourses
      : [];

  const completedRequiredCount =
    requiredCourses.filter((course) => {
      if (course.requiredCount) {
        return (
          profile.chapelCount >=
          course.requiredCount
        );
      }

      return profile.completedCourses.includes(
        course.name
      );
    }).length;

  // 균형교양 영역
  const balancedAreas =
    supportedYear && rules
      ? rules.balancedGeneralAreas
      : [];

  const validCompletedAreas =
    balancedAreas.filter((area) =>
      profile.completedBalancedAreas.includes(
        area
      )
    );

  const remainingBalancedAreas =
    graduation
      ? Math.max(
          0,
          graduation.minimumBalancedAreas -
          validCompletedAreas.length
        )
      : null;

  // 학생 정보 및 학점 수정
  function updateNumber(
    key: NumericProfileKey,
    value: string
  ) {
    let number = Number(value);

    if (!Number.isFinite(number)) {
      return;
    }

    number = Math.max(0, number);

    if (key === "previousGpa") {
      number = Math.min(4.5, number);
    } else {
      number = Math.floor(number);
    }

    if (key === "savedCredits") {
      number = Math.min(3, number);
    }

    if (key === "grade") {
      number = Math.min(
        4,
        Math.max(1, number)
      );
    }

    if (key === "admissionYear") {
      if (!admissionYears.includes(number)) {
        return;
      }
    }

    onUpdateProfile({
      ...profile,
      [key]: number,
    });
  }

  // 필수 교과목 이수 여부 변경
  function toggleCompletedCourse(
    courseName: string
  ) {
    const completed =
      profile.completedCourses.includes(
        courseName
      );

    onUpdateProfile({
      ...profile,

      completedCourses: completed
        ? profile.completedCourses.filter(
            (name) => name !== courseName
          )
        : [
            ...profile.completedCourses,
            courseName,
          ],
    });
  }

  // 모든 학번에서 이수 완료 과목 직접 입력
  function addCompletedCourse() {
    const name =
      completedCourseInput.trim();

    if (!name) {
      setMessage(
        "이수 완료한 교과목명을 입력해 주세요."
      );

      return;
    }

    if (
      profile.completedCourses.includes(name)
    ) {
      setMessage(
        "이미 등록된 이수 완료 과목입니다."
      );

      return;
    }

    onUpdateProfile({
      ...profile,

      completedCourses: [
        ...profile.completedCourses,
        name,
      ],
    });

    setCompletedCourseInput("");

    setMessage(
      `${name} 이수 완료 과목이 등록되었습니다.`
    );
  }

  // 직접 등록한 이수 완료 과목 삭제
  function removeCompletedCourse(
    courseName: string
  ) {
    onUpdateProfile({
      ...profile,

      completedCourses:
        profile.completedCourses.filter(
          (name) => name !== courseName
        ),
    });

    setMessage(
      `${courseName} 이수 정보가 삭제되었습니다.`
    );
  }

  // 균형교양 영역 변경
  function toggleBalancedArea(
    area: string
  ) {
    const selected =
      profile.completedBalancedAreas.includes(
        area
      );

    onUpdateProfile({
      ...profile,

      completedBalancedAreas: selected
        ? profile.completedBalancedAreas.filter(
            (item) => item !== area
          )
        : [
            ...profile.completedBalancedAreas,
            area,
          ],
    });
  }

  return (
    <div className="credit-manager-page">

      {/* 페이지 제목 */}
      <section className="page-title-section">
        <span className="page-eyebrow">
          ACADEMIC CREDIT MANAGEMENT
        </span>

        <h1>나의 학점 및 이수 현황 관리</h1>

        <p>
          입학연도와 현재 학년,
          취득학점 및 신청 가능 학점을
          관리하고 나만의 수강 계획을
          준비하세요.
        </p>
      </section>

      {/* 학생 정보 */}
      <section className="student-profile-card">
        <div className="section-heading">
          <div className="section-icon">
            <UserRound size={24} />
          </div>

          <div>
            <h3>나의 학적 정보</h3>
            <p>STUDENT PROFILE</p>
          </div>
        </div>

        <div className="profile-input-grid">
          <label>
            대학교

            <input
              value="한남대학교"
              readOnly
            />
          </label>

          <label>
            소속 학과

            <input
              value={profile.department}
              readOnly
            />
          </label>

          <label>
            입학연도

            <select
              value={profile.admissionYear}
              onChange={(event) =>
                updateNumber(
                  "admissionYear",
                  event.target.value
                )
              }
            >
              {admissionYears.map((year) => (
                <option
                  key={year}
                  value={year}
                >
                  {year}학번
                </option>
              ))}
            </select>
          </label>

          <label>
            현재 학년

            <select
              value={profile.grade}
              onChange={(event) =>
                updateNumber(
                  "grade",
                  event.target.value
                )
              }
            >
              {[1, 2, 3, 4].map((grade) => (
                <option
                  key={grade}
                  value={grade}
                >
                  {grade}학년
                </option>
              ))}
            </select>
          </label>

          <label>
            현재 총 취득학점

            <input
              type="number"
              min={0}
              value={profile.totalEarnedCredits}
              onChange={(event) =>
                updateNumber(
                  "totalEarnedCredits",
                  event.target.value
                )
              }
            />
          </label>

          <label>
            직전 학기 평점

            <input
              type="number"
              min={0}
              max={4.5}
              step={0.01}
              value={profile.previousGpa}
              onChange={(event) =>
                updateNumber(
                  "previousGpa",
                  event.target.value
                )
              }
            />
          </label>

          <label>
            인정된 학점 Save

            <select
              value={profile.savedCredits}
              onChange={(event) =>
                updateNumber(
                  "savedCredits",
                  event.target.value
                )
              }
            >
              {[0, 1, 2, 3].map((credit) => (
                <option
                  key={credit}
                  value={credit}
                >
                  {credit}학점
                </option>
              ))}
            </select>
          </label>

          <label>
            실제 신청 가능 학점

            <input
              type="number"
              min={0}
              value={profile.maxCredits}
              onChange={(event) =>
                updateNumber(
                  "maxCredits",
                  event.target.value
                )
              }
            />
          </label>
        </div>

        <div className="credit-notice">
          <p>
            <Save size={16} />
            {" "}
            입력한 학생 정보는 자동으로
            브라우저에 저장됩니다.
          </p>

          <p>
            휴학 및 복학 학생도 이용할 수
            있도록 입학연도와 현재 학년은
            독립적으로 선택할 수 있습니다.
          </p>
        </div>
      </section>

      {/* 공식 기준 미등록 안내 */}
      {!supportedYear && (
        <section className="dashboard-notice">
          <AlertTriangle size={23} />

          <div>
            <strong>
              {profile.admissionYear}학번
              공식 졸업 기준 확인 필요
            </strong>

            <p>
              현재 등록된 공식 학점 기준은
              {rules
                ? ` ${rules.graduation.supportedAdmissionYear}학번`
                : " 확인되지 않은 상태"}
              입니다.
            </p>

            <p>
              해당 학번의 졸업 기준이
              등록되지 않았더라도
              학점 입력, 시간표 관리,
              강의 추천 및 수강신청 연습은
              모두 이용할 수 있습니다.
            </p>
          </div>
        </section>
      )}

      {/* 핵심 학점 통계 */}
      <section className="credit-summary-grid">
        <article className="stat-card">
          <div className="stat-icon lavender">
            <GraduationCap size={24} />
          </div>

          <span className="stat-label">
            현재 취득학점
          </span>

          <div className="stat-value">
            {earnedCredits}
            <span>학점</span>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon mint">
            <CalendarDays size={24} />
          </div>

          <span className="stat-label">
            이번 학기 신청 예정 학점
          </span>

          <div className="stat-value">
            {plannedCredits}
            <span>학점</span>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon blue">
            <BookOpen size={24} />
          </div>

          <span className="stat-label">
            이번 학기 이수 후 예상 학점
          </span>

          <div className="stat-value">
            {expectedCredits}
            <span>학점</span>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon peach">
            <Target size={24} />
          </div>

          <span className="stat-label">
            졸업까지 부족한 총 학점
          </span>

          <div className="stat-value">
            {remainingCredits ?? "-"}
            <span>학점</span>
          </div>

          {!supportedYear && (
            <span className="stat-footer">
              공식 기준 확인 필요
            </span>
          )}
        </article>
      </section>

      {/* 졸업학점 달성률 */}
      {graduation && (
        <section className="credit-overview">
          <div className="section-heading">
            <div className="section-icon">
              <Target size={24} />
            </div>

            <div>
              <h3>졸업학점 달성 현황</h3>
              <p>GRADUATION PROGRESS</p>
            </div>
          </div>

          <div className="credit-progress-title">
            <strong>{earnedCredits}</strong>

            <span>
              / {targetCredits}학점
            </span>
          </div>

          <div className="credit-progress-track">
            <div
              className="credit-progress-fill"
              style={{
                width: `${graduationProgress ?? 0}%`,
              }}
            />
          </div>

          <div className="progress-caption">
            <span>총 학점 달성률</span>

            <strong>
              {graduationProgress}%
            </strong>
          </div>

          <div className="credit-detail-grid">
            <div>
              <span>현재 취득학점</span>
              <strong>{earnedCredits}학점</strong>
            </div>

            <div>
              <span>이수 후 예상 학점</span>
              <strong>{expectedCredits}학점</strong>
            </div>

            <div>
              <span>이수 후 부족 학점</span>

              <strong>
                {expectedRemainingCredits}학점
              </strong>
            </div>
          </div>

          <p className="credit-notice">
            총 학점 달성률은 실제 졸업 가능
            여부를 의미하지 않습니다.
            전공 및 교양별 세부 이수 요건을
            함께 확인해야 합니다.
          </p>
        </section>
      )}

      {/* 모든 학번 공통 이수학점 관리 */}
      <section className="credit-category-card">
        <div className="section-heading">
          <div className="section-icon">
            <BookOpen size={24} />
          </div>

          <div>
            <h3>이수구분별 취득학점 관리</h3>
            <p>CREDIT CATEGORY MANAGEMENT</p>
          </div>
        </div>

        <div className="table-scroll">
          <table className="credit-table">
            <thead>
              <tr>
                <th>이수구분</th>
                <th>현재 취득학점</th>
                <th>추가 이수 예정</th>
                <th>예상 취득학점</th>
                <th>공식 기준</th>
                <th>예상 부족 학점</th>
              </tr>
            </thead>

            <tbody>
              {creditItems.map((item) => {
                const current =
                  Number(profile[item.key]);

                const expected =
                  current + item.planned;

                const missing =
                  item.target !== null
                    ? Math.max(
                        0,
                        item.target - expected
                      )
                    : null;

                return (
                  <tr key={item.key}>
                    <td>
                      <strong>
                        {item.label}
                      </strong>
                    </td>

                    <td>
                      <input
                        type="number"
                        min={0}
                        value={current}
                        aria-label={
                          `${item.label} 취득학점`
                        }
                        onChange={(event) =>
                          updateNumber(
                            item.key,
                            event.target.value
                          )
                        }
                      />
                    </td>

                    <td>
                      {item.planned}학점
                    </td>

                    <td>
                      {expected}학점
                    </td>

                    <td>
                      {item.target !== null
                        ? `${item.target}학점`
                        : "별도 확인"}
                    </td>

                    <td>
                      {missing !== null
                        ? `${missing}학점`
                        : "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="general-credit-summary">
          <h3>현재 학점 입력 현황</h3>

          <div className="credit-detail-grid">
            <div>
              <span>이수구분별 학점 합계</span>

              <strong>
                {categoryCreditSum}학점
              </strong>
            </div>

            <div>
              <span>입력한 총 취득학점</span>

              <strong>
                {earnedCredits}학점
              </strong>
            </div>

            <div>
              <span>두 값의 차이</span>

              <strong>
                {Math.abs(
                  earnedCredits -
                  categoryCreditSum
                )}학점
              </strong>
            </div>
          </div>
        </div>

        {categoryCreditSum !== earnedCredits && (
          <div
            className="conflict-warning"
            style={{ marginTop: 15 }}
          >
            <AlertTriangle size={18} />

            <span>
              총 취득학점과 이수구분별
              학점 합계가 일치하지 않습니다.
              학교의 수강성적 정보를 참고해
              입력한 학점을 확인해 주세요.
            </span>
          </div>
        )}

        <p className="credit-notice">
          이수구분별 취득학점은 학교의
          성적 조회 정보를 참고하여
          입력해 주세요.
        </p>
      </section>

      {/* 교양학점 관리 */}
      <section className="credit-overview">
        <div className="section-heading">
          <div className="section-icon">
            <BookOpen size={24} />
          </div>

          <div>
            <h3>교양학점 이수 현황</h3>
            <p>GENERAL EDUCATION CREDITS</p>
          </div>
        </div>

        <div className="credit-detail-grid">
          <div>
            <span>현재 교양 취득학점</span>

            <strong>
              {currentGeneralCredits}학점
            </strong>
          </div>

          <div>
            <span>추가 이수 예정</span>

            <strong>
              {plannedGeneralCredits}학점
            </strong>
          </div>

          <div>
            <span>예상 교양 취득학점</span>

            <strong>
              {expectedGeneralCredits}학점
            </strong>
          </div>
        </div>

        {graduation ? (
          <div className="general-credit-summary">
            <h3>
              공식 교양학점 기준
            </h3>

            <p>
              교양학점 기준:
              {" "}
              {graduation.generalEducationCredits}학점
            </p>

            <p>
              균형교양 기준:
              {" "}
              {graduation.balancedGeneralCredits}학점
            </p>

            <p>
              균형교양 최소 이수 영역:
              {" "}
              {graduation.minimumBalancedAreas}개
            </p>

            <p>
              이수 후 예상 부족 교양학점:
              {" "}
              <strong>
                {Math.max(
                  0,
                  graduation.generalEducationCredits -
                  expectedGeneralCredits
                )}학점
              </strong>
            </p>
          </div>
        ) : (
          <p className="credit-notice">
            해당 입학연도의 공식 교양학점
            기준은 별도 확인이 필요합니다.
            현재 이수 현황은 계속 관리할
            수 있습니다.
          </p>
        )}
      </section>

      {/* 공식 필수 이수 교과목 */}
      {supportedYear &&
        requiredCourses.length > 0 && (
          <section className="required-course-card">
            <div className="section-heading">
              <div className="section-icon">
                <ClipboardCheck size={24} />
              </div>

              <div>
                <h3>필수 이수 교과목 관리</h3>

                <p>
                  {completedRequiredCount}
                  /{requiredCourses.length}
                  {" "}개 항목 완료
                </p>
              </div>
            </div>

            <div className="required-course-list">
              {requiredCourses.map((course) => {
                const completed =
                  course.requiredCount
                    ? profile.chapelCount >=
                      course.requiredCount
                    : profile.completedCourses.includes(
                        course.name
                      );

                return (
                  <div
                    key={course.name}
                    className={
                      completed
                        ? "required-course-item completed"
                        : "required-course-item"
                    }
                  >
                    <div>
                      <strong>
                        {course.name}
                      </strong>

                      <p>
                        {course.credits}학점

                        {course.requiredCount
                          ? ` · ${course.requiredCount}회 이수 기준`
                          : ""}
                      </p>
                    </div>

                    {course.requiredCount ? (
                      <label>
                        이수 횟수

                        <input
                          type="number"
                          min={0}
                          value={profile.chapelCount}
                          onChange={(event) =>
                            updateNumber(
                              "chapelCount",
                              event.target.value
                            )
                          }
                        />
                      </label>
                    ) : (
                      <button
                        className={
                          completed
                            ? "required-check completed"
                            : "required-check"
                        }
                        onClick={() =>
                          toggleCompletedCourse(
                            course.name
                          )
                        }
                      >
                        <CheckCircle2 size={17} />

                        {completed
                          ? "이수 완료"
                          : "미이수"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

      {/* 모든 학번 이수 완료 과목 직접 관리 */}
      <section className="required-course-card">
        <div className="section-heading">
          <div className="section-icon">
            <ClipboardCheck size={24} />
          </div>

          <div>
            <h3>나의 이수 완료 교과목</h3>
            <p>COMPLETED COURSES</p>
          </div>
        </div>

        <p className="credit-notice">
          이미 이수한 전공 및 교양 과목을
          직접 등록해 주세요. 등록된 과목은
          맞춤 강의 추천 및 추가 취득학점
          계산에서 제외됩니다.
        </p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            addCompletedCourse();
          }}
          style={{
            display: "flex",
            gap: 10,
            margin: "20px 0",
          }}
        >
          <input
            type="text"
            value={completedCourseInput}
            placeholder="이수 완료한 교과목명 입력"
            onChange={(event) =>
              setCompletedCourseInput(
                event.target.value
              )
            }
          />

          <button
            type="submit"
            className="primary-button"
            style={{
              whiteSpace: "nowrap",
            }}
          >
            과목 추가
          </button>
        </form>

        {message && (
          <div
            className="course-message"
            role="status"
            style={{
              marginBottom: 15,
            }}
          >
            <Info size={18} />

            <span>{message}</span>

            <button
              onClick={() => setMessage("")}
            >
              ×
            </button>
          </div>
        )}

        <div className="required-course-list">
          {profile.completedCourses.map(
            (courseName) => (
              <div
                className="required-course-item completed"
                key={courseName}
              >
                <div>
                  <strong>
                    {courseName}
                  </strong>

                  <p>이수 완료 교과목</p>
                </div>

                <button
                  className="remove-course-button"
                  onClick={() =>
                    removeCompletedCourse(
                      courseName
                    )
                  }
                >
                  삭제
                </button>
              </div>
            )
          )}
        </div>

        {profile.completedCourses.length === 0 && (
          <div className="empty-state">
            <BookOpen size={35} />

            <p>
              아직 등록된 이수 완료
              교과목이 없습니다.
            </p>
          </div>
        )}
      </section>

      {/* 균형교양 영역 관리 */}
      {supportedYear &&
        balancedAreas.length > 0 && (
          <section className="balanced-area-card">
            <div className="section-heading">
              <div className="section-icon">
                <Target size={24} />
              </div>

              <div>
                <h3>균형교양 영역별 이수 관리</h3>
                <p>BALANCED EDUCATION AREAS</p>
              </div>
            </div>

            <p>
              현재 이수 영역:
              {" "}
              <strong>
                {validCompletedAreas.length}개
              </strong>
            </p>

            <p className="credit-notice">
              추가로 필요한 영역:
              {" "}
              {remainingBalancedAreas}개
            </p>

            <div className="balanced-area-grid">
              {balancedAreas.map((area) => {
                const completed =
                  profile.completedBalancedAreas.includes(
                    area
                  );

                return (
                  <label
                    key={area}
                    className={
                      completed
                        ? "balanced-area selected"
                        : "balanced-area"
                    }
                  >
                    <input
                      type="checkbox"
                      checked={completed}
                      onChange={() =>
                        toggleBalancedArea(area)
                      }
                    />

                    <span>{area}</span>
                  </label>
                );
              })}
            </div>
          </section>
        )}

      {/* 모든 학번 신청 가능 학점 관리 */}
      <section className="registration-credit-card">
        <div className="section-heading">
          <div className="section-icon">
            <Calculator size={24} />
          </div>

          <div>
            <h3>개인별 수강신청 가능 학점</h3>
            <p>REGISTRATION CREDIT LIMIT</p>
          </div>
        </div>

        <div className="profile-input-grid">
          <label>
            직전 학기 평점

            <input
              type="number"
              min={0}
              max={4.5}
              step={0.01}
              value={profile.previousGpa}
              onChange={(event) =>
                updateNumber(
                  "previousGpa",
                  event.target.value
                )
              }
            />
          </label>

          <label>
            인정된 학점 Save

            <input
              type="number"
              min={0}
              max={3}
              value={profile.savedCredits}
              onChange={(event) =>
                updateNumber(
                  "savedCredits",
                  event.target.value
                )
              }
            />
          </label>

          <label>
            실제 신청 가능 학점

            <input
              type="number"
              min={0}
              value={profile.maxCredits}
              onChange={(event) =>
                updateNumber(
                  "maxCredits",
                  event.target.value
                )
              }
            />
          </label>
        </div>

        {calculatedMaxCredits !== null && (
          <div className="calculated-credit">
            <Calculator size={30} />

            <div>
              <span>
                등록된 기준에 따른
                신청 가능 학점 참고값
              </span>

              <strong>
                {calculatedMaxCredits}학점
              </strong>
            </div>
          </div>
        )}

        <div className="credit-detail-grid">
          <div>
            <span>개인별 신청 한도</span>

            <strong>
              {profile.maxCredits}학점
            </strong>
          </div>

          <div>
            <span>신청 예정 학점</span>

            <strong>
              {plannedCredits}학점
            </strong>
          </div>

          <div>
            <span>추가 신청 가능 학점</span>

            <strong>
              {availableRegistrationCredits}학점
            </strong>
          </div>
        </div>

        {plannedCredits > profile.maxCredits && (
          <div
            className="conflict-warning"
            style={{ marginTop: 18 }}
          >
            <AlertTriangle size={18} />

            현재 시간표가 개인별 신청
            가능 학점을 초과합니다.
            나의 시간표에서 강의를
            조정해 주세요.
          </div>
        )}

        <p className="credit-notice">
          실제 신청 가능 학점은 학교에서
          확인한 본인의 신청 한도를 입력해
          주세요. 입력된 학점은 시간표,
          맞춤 강의 추천 및 수강신청
          리허설에 자동으로 반영됩니다.
        </p>

        <button
          className="detail-link"
          onClick={() =>
            onNavigate("timetable")
          }
        >
          나의 시간표 확인
          <ArrowUpRight size={17} />
        </button>
      </section>

      {/* 재수강 안내 */}
      {supportedYear && rules && (
        <section className="dashboard-notice">
          <Info size={22} />

          <div>
            <strong>
              재수강 및 중복 학점 안내
            </strong>

            <p>
              등록된 재수강 기준 성적:
              {" "}
              {rules.retake.eligibleGrades.join(", ")}
            </p>

            <p>
              재수강 최고 성적 기준:
              {" "}
              {rules.retake.maximumGrade}
            </p>

            <p>
              이미 이수한 과목의 재수강은
              추가 취득학점 계산에서 제외됩니다.
              실제 재수강 자격과 성적 처리
              기준은 학교에서 확인해야 합니다.
            </p>
          </div>
        </section>
      )}

      {/* 맞춤형 강의 추천 연결 */}
      <section className="credit-recommendation-banner">
        <Sparkles size={38} />

        <div>
          <h2>
            나에게 필요한 강의를 찾아보세요.
          </h2>

          <p>
            {profile.admissionYear}학번
            {" · "}
            {profile.grade}학년의
            학적 정보와 이수 현황,
            신청 가능 학점을 바탕으로
            강의를 추천합니다.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() =>
            onNavigate("recommendations")
          }
        >
          맞춤 강의 추천
          <ArrowUpRight size={18} />
        </button>
      </section>

      {/* 데이터 출처 */}
      <section className="dashboard-notice">
        <Info size={22} />

        <div>
          <strong>
            학점 관리 이용 안내
          </strong>

          <p>
            본 서비스는 수강신청 준비를 위한
            비공식 학점 관리 서비스입니다.
          </p>

          {rules && (
            <p>
              등록된 학점 기준 자료:
              {" "}{rules.source}
            </p>
          )}

          <p>
            모든 학번에서 직접 입력한
            학점 정보는 관리할 수 있지만,
            공식 졸업 기준이 확인되지 않은
            학번의 부족 학점이나 필수 이수
            요건은 임의로 계산하지 않습니다.
          </p>

          <p>
            졸업인증제, 어학 점수,
            자격증 및 비교과 활동은
            본 서비스의 관리 대상에서
            제외됩니다.
          </p>
        </div>
      </section>
    </div>
  );
}


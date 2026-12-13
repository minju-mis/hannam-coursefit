
import { useState } from "react";

import {
  GraduationCap,
  ArrowRight,
  ShieldCheck,
  UserRound,
  BookOpen,
  Info,
} from "lucide-react";

import type {
  StudentProfile,
} from "../types";

interface StudentSetupProps {
  profile: StudentProfile;
  onComplete: (profile: StudentProfile) => void;
}

export default function StudentSetup({
  profile,
  onComplete,
}: StudentSetupProps) {
  const [admissionYear, setAdmissionYear] =
    useState("");

  const [grade, setGrade] =
    useState("");

  const [earnedCredits, setEarnedCredits] =
    useState("0");

  const [maxCredits, setMaxCredits] =
    useState("17");

  const [previousGpa, setPreviousGpa] =
    useState("0");

  const [savedCredits, setSavedCredits] =
    useState("0");

  const currentYear = 2026;

  const admissionYears = Array.from(
    { length: 17 },
    (_, index) => currentYear - index
  );

  const valid =
    admissionYear !== "" &&
    grade !== "" &&
    earnedCredits !== "" &&
    maxCredits !== "" &&
    previousGpa !== "" &&
    savedCredits !== "" &&
    Number(earnedCredits) >= 0 &&
    Number(maxCredits) > 0 &&
    Number(previousGpa) >= 0 &&
    Number(previousGpa) <= 4.5 &&
    Number(savedCredits) >= 0 &&
    Number(savedCredits) <= 3;

  function handleComplete() {
    if (!valid) return;

    onComplete({
      ...profile,
      admissionYear: Number(admissionYear),
      grade: Number(grade),
      department: "경영정보학과",
      totalEarnedCredits: Number(earnedCredits),
      maxCredits: Number(maxCredits),
      previousGpa: Number(previousGpa),
      savedCredits: Number(savedCredits),
    });
  }

  return (
    <div className="student-setup-page">
      <section className="student-setup-brand">
        <div className="setup-brand-icon">
          <GraduationCap size={42} />
        </div>

        <span>HANNAM UNIVERSITY</span>

        <h1>HANNAM COURSE FIT</h1>

        <p>
          한남대학교 맞춤형 수강신청 지원 플랫폼
        </p>
      </section>

      <section className="student-setup-card">
        <div className="section-heading">
          <div className="section-icon">
            <UserRound size={25} />
          </div>

          <div>
            <h3>나의 학적 정보 설정</h3>
            <p>STUDENT PROFILE SETUP</p>
          </div>
        </div>

        <h2>
          성공적인 수강신청,
          <br />
          나만의 계획부터 시작하세요.
        </h2>

        <p className="setup-description">
          학번과 학년, 현재 취득학점을 입력하면
          나에게 필요한 강의를 추천받고
          실전 수강신청을 연습할 수 있습니다.
        </p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleComplete();
          }}
        >
          <div className="setup-university">
            <BookOpen size={25} />

            <div>
              <strong>한남대학교</strong>
              <p>경영정보학과</p>
            </div>
          </div>

          <div className="setup-input-grid">
            <label>
              입학연도

              <select
                value={admissionYear}
                required
                onChange={(event) =>
                  setAdmissionYear(event.target.value)
                }
              >
                <option value="">
                  학번을 선택하세요.
                </option>

                {admissionYears.map((year) => (
                  <option key={year} value={year}>
                    {year}학번
                  </option>
                ))}
              </select>
            </label>

            <label>
              현재 학년

              <select
                value={grade}
                required
                onChange={(event) =>
                  setGrade(event.target.value)
                }
              >
                <option value="">
                  학년을 선택하세요.
                </option>

                {[1, 2, 3, 4].map((year) => (
                  <option key={year} value={year}>
                    {year}학년
                  </option>
                ))}
              </select>
            </label>

            <label>
              현재 총 취득학점

              <input
                type="number"
                min={0}
                required
                value={earnedCredits}
                onChange={(event) =>
                  setEarnedCredits(event.target.value)
                }
              />
            </label>

            <label>
              실제 신청 가능 학점

              <input
                type="number"
                min={1}
                required
                value={maxCredits}
                onChange={(event) =>
                  setMaxCredits(event.target.value)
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
                required
                value={previousGpa}
                onChange={(event) =>
                  setPreviousGpa(event.target.value)
                }
              />
            </label>

            <label>
              인정된 학점 Save

              <select
                value={savedCredits}
                onChange={(event) =>
                  setSavedCredits(event.target.value)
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
          </div>

          <div className="setup-notice">
            <Info size={20} />

            <p>
              휴학 및 복학 학생도 이용할 수 있도록
              입학연도와 현재 학년은 독립적으로
              선택할 수 있습니다.
              신입생은 취득학점과 직전 학기 평점을
              0으로 입력해 주세요.
              신청 가능 학점은 학교에서 확인한
              본인의 실제 신청 한도를 입력하세요.
            </p>
          </div>

          <div className="setup-privacy">
            <ShieldCheck size={19} />

            <p>
              입력한 정보는 현재 브라우저에만
              저장됩니다. 실제 학교 계정이나
              비밀번호는 필요하지 않습니다.
            </p>
          </div>

          <button
            type="submit"
            className="primary-button setup-start-button"
            disabled={!valid}
          >
            나의 코스핏 시작하기
            <ArrowRight size={20} />
          </button>
        </form>
      </section>

      <footer className="setup-footer">
        HANNAM COURSE FIT © 2026
        <br />
        한남대학교 비공식 수강신청 지원 및 연습 서비스
      </footer>
    </div>
  );
}

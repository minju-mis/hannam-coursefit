
import { useEffect, useState } from "react";

import {
  GraduationCap,
  Timer,
  ShoppingCart,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  Search,
  CalendarDays,
  BookOpen,
  RotateCcw,
  Play,
  ArrowRight,
  ExternalLink,
  Info,
  Trophy,
  Clock3,
  XCircle,
  ShieldCheck,
  RefreshCw,
  LockKeyhole,
} from "lucide-react";

import type {
  Course,
  StudentProfile,
  PlanType,
  PracticeRecord,
  EnrollmentResult,
  Page,
} from "../types";

import {
  getTotalCredits,
  findConflicts,
} from "../utils/scheduleUtils";

type RegistrationTab =
  | "auto"
  | "basket"
  | "main";

type PracticePhase =
  | "preparation"
  | "countdown"
  | "running"
  | "finished";

type Difficulty =
  | "easy"
  | "normal"
  | "hard";

interface RehearsalProps {
  courses: Course[];
  planA: Course[];
  planB: Course[];
  activePlan: PlanType;
  profile: StudentProfile;
  onSaveRecord: (record: PracticeRecord) => void;
  onNavigate: (page: Page) => void;
}

const AUTO_LIMIT = 12;
const BASKET_LIMIT = 30;

const DIFFICULTY_SETTINGS = {
  easy: {
    label: "초급",
    interval: 12,
    reduction: 0,
    demand: 5,
  },
  normal: {
    label: "실전",
    interval: 6,
    reduction: 1,
    demand: 10,
  },
  hard: {
    label: "고난도",
    interval: 3,
    reduction: 3,
    demand: 16,
  },
};

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;

  return (
    String(minutes).padStart(2, "0") +
    ":" +
    String(rest).padStart(2, "0")
  );
}

function generateVerificationCode() {
  return String(
    Math.floor(Math.random() * 10000)
  ).padStart(4, "0");
}

function duplicateCourse(
  course: Course,
  list: Course[]
) {
  return list.some(
    (item) =>
      item.id === course.id ||
      item.code === course.code
  );
}

function formatSchedule(course: Course) {
  return (
    course.schedule
      .map(
        (time) =>
          `${time.day} ${time.startTime}~${time.endTime}`
      )
      .join(" / ") || "미정"
  );
}

export default function Rehearsal({
  courses,
  planA,
  planB,
  activePlan,
  profile,
  onSaveRecord,
  onNavigate,
}: RehearsalProps) {
  // 신청 단계
  const [tab, setTab] =
    useState<RegistrationTab>("auto");

  const [phase, setPhase] =
    useState<PracticePhase>("preparation");

  const [difficulty, setDifficulty] =
    useState<Difficulty>("normal");

  // 신청 강의 목록
  const [autoCourses, setAutoCourses] =
    useState<Course[]>([]);

  const [basketCourses, setBasketCourses] =
    useState<Course[]>([]);

  const [registeredCourses, setRegisteredCourses] =
    useState<Course[]>([]);

  const [targetCourses, setTargetCourses] =
    useState<Course[]>([]);

  // 검색 및 필터
  const [keyword, setKeyword] = useState("");

  const [gradeFilter, setGradeFilter] =
    useState("전체");

  const [categoryFilter, setCategoryFilter] =
    useState("전체");

  const [departmentFilter, setDepartmentFilter] =
    useState("전체");

  const [message, setMessage] = useState("");

  const [autoProcessed, setAutoProcessed] =
    useState(false);

  // 연습 시간 설정
  const [countdownLength, setCountdownLength] =
    useState(30);

  const [practiceLength, setPracticeLength] =
    useState(60);

  const [deadline, setDeadline] =
    useState(0);

  const [secondsLeft, setSecondsLeft] =
    useState(30);

  const [elapsed, setElapsed] =
    useState(0);

  // 신청 결과
  const [results, setResults] =
    useState<EnrollmentResult[]>([]);

  const [saved, setSaved] = useState(false);

  const [remainingSeats, setRemainingSeats] =
    useState<Record<string, number>>({});

  // 4자리 랜덤번호 인증
  const [pendingCourse, setPendingCourse] =
    useState<Course | null>(null);

  const [verificationCode, setVerificationCode] =
    useState("");

  const [verificationInput, setVerificationInput] =
    useState("");

  const [verificationError, setVerificationError] =
    useState("");

  const [verificationFailures, setVerificationFailures] =
    useState(0);

  const activeCourses =
    activePlan === "A" ? planA : planB;

  const autoCredits =
    getTotalCredits(autoCourses);

  const basketCredits =
    getTotalCredits(basketCourses);

  const registeredCredits =
    getTotalCredits(registeredCourses);

  const availableCredits = Math.max(
    0,
    profile.maxCredits - registeredCredits
  );

  const categories = [
    "전체",
    ...Array.from(
      new Set(
        courses.map((course) => course.category)
      )
    ),
  ];

  const departments = [
    "전체",
    ...Array.from(
      new Set(
        courses.map((course) => course.department)
      )
    ),
  ];

  // 강의 검색
  const filteredCourses = courses.filter(
    (course) => {
      const text = [
        course.name,
        course.code,
        course.professor,
        course.department,
      ]
        .join(" ")
        .toLowerCase();

      return (
        text.includes(
          keyword.trim().toLowerCase()
        ) &&
        (
          gradeFilter === "전체" ||
          course.grade === Number(gradeFilter)
        ) &&
        (
          categoryFilter === "전체" ||
          course.category === categoryFilter
        ) &&
        (
          departmentFilter === "전체" ||
          course.department === departmentFilter
        )
      );
    }
  );

  // 카운트다운 및 수강신청 제한 시간
  useEffect(() => {
    if (
      phase !== "countdown" &&
      phase !== "running"
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil(
          (deadline - Date.now()) / 1000
        )
      );

      setSecondsLeft(remaining);

      if (phase === "countdown") {
        if (remaining === 0) {
          setPhase("running");

          setDeadline(
            Date.now() + practiceLength * 1000
          );

          setSecondsLeft(practiceLength);

          setMessage(
            "본수강신청이 시작되었습니다!"
          );
        }
      } else {
        setElapsed(
          practiceLength - remaining
        );

        if (remaining === 0) {
          setElapsed(practiceLength);
          setPendingCourse(null);
          setVerificationInput("");
          setVerificationCode("");
          setVerificationError("");
          setPhase("finished");

          setMessage(
            "수강신청 제한 시간이 종료되었습니다."
          );
        }
      }
    }, 200);

    return () => window.clearInterval(timer);
  }, [phase, deadline, practiceLength]);

  // 모의 경쟁 상황
  // 인증번호 입력 중에도 좌석이 감소함
  useEffect(() => {
    if (phase !== "running") {
      return;
    }

    const timer = window.setInterval(() => {
      setRemainingSeats((previous) => {
        const updated = { ...previous };

        Object.keys(updated).forEach((id) => {
          if (Math.random() < 0.65) {
            updated[id] = Math.max(
              0,
              updated[id] - 1
            );
          }
        });

        return updated;
      });
    },
    DIFFICULTY_SETTINGS[difficulty].interval *
      1000);

    return () => window.clearInterval(timer);
  }, [phase, difficulty]);

  // 자동수강신청: 번호 인증 없이 등록
  function addAutoCourse(course: Course) {
    if (
      autoProcessed ||
      phase !== "preparation"
    ) {
      setMessage(
        "현재는 자동수강신청 등록 기간이 아닙니다."
      );
      return;
    }

    if (duplicateCourse(course, autoCourses)) {
      setMessage(
        "동일 교과목이 이미 등록되어 있습니다."
      );
      return;
    }

    const conflicts = findConflicts(
      course,
      autoCourses
    );

    if (conflicts.length > 0) {
      setMessage(
        `${conflicts
          .map((item) => item.name)
          .join(", ")} 강의와 수업시간이 겹칩니다.`
      );
      return;
    }

    if (
      autoCredits + course.credits >
      Math.min(AUTO_LIMIT, profile.maxCredits)
    ) {
      setMessage(
        "자동수강신청 가능 학점을 초과했습니다."
      );
      return;
    }

    setAutoCourses((previous) => [
      ...previous,
      course,
    ]);

    setMessage(
      `${course.name} 자동수강신청 등록 완료`
    );
  }

  // 장바구니: 번호 인증 없이 등록
  function addBasketCourse(course: Course) {
    if (phase !== "preparation") {
      setMessage(
        "장바구니 등록은 준비 단계에서 가능합니다."
      );
      return;
    }

    if (
      duplicateCourse(course, registeredCourses)
    ) {
      setMessage(
        "이미 자동수강신청에 성공한 교과목입니다."
      );
      return;
    }

    if (
      basketCourses.some(
        (item) => item.id === course.id
      )
    ) {
      setMessage(
        "이미 장바구니에 등록된 강의입니다."
      );
      return;
    }

    if (
      basketCredits + course.credits >
      BASKET_LIMIT
    ) {
      setMessage(
        "장바구니는 최대 30학점까지 등록할 수 있습니다."
      );
      return;
    }

    // 장바구니에서는 시간표 중복 허용
    setBasketCourses((previous) => [
      ...previous,
      course,
    ]);

    setMessage(
      `${course.name} 장바구니 등록 완료`
    );
  }

  // Plan A/B 불러오기
  function importPlan(
    plan: Course[],
    planName: PlanType
  ) {
    if (phase !== "preparation") {
      return;
    }

    let updated = [...basketCourses];
    let addedCount = 0;
    let skippedCount = 0;

    plan.forEach((course) => {
      const exists = updated.some(
        (item) => item.id === course.id
      );

      const registered = duplicateCourse(
        course,
        registeredCourses
      );

      if (
        !exists &&
        !registered &&
        getTotalCredits(updated) +
          course.credits <= BASKET_LIMIT
      ) {
        updated = [...updated, course];
        addedCount++;
      } else {
        skippedCount++;
      }
    });

    setBasketCourses(updated);

    setMessage(
      `PLAN ${planName}: ${addedCount}개 강의 추가, ${skippedCount}개 제외`
    );
  }

  // 자동수강신청 일괄 처리
  function processAutoRegistration() {
    if (
      autoProcessed ||
      phase !== "preparation"
    ) {
      return;
    }

    const successful: Course[] = [];
    const failed: Course[] = [];
    const newResults: EnrollmentResult[] = [];

    const demand =
      DIFFICULTY_SETTINGS[difficulty].demand;

    autoCourses.forEach((course) => {
      const extraDemand = Math.floor(
        Math.random() * demand
      );

      const simulatedDemand =
        course.enrolled + extraDemand + 1;

      const enoughSeats =
        simulatedDemand <= course.capacity;

      const enoughCredits =
        getTotalCredits(successful) +
          course.credits <= profile.maxCredits;

      if (enoughSeats && enoughCredits) {
        successful.push(course);

        newResults.push({
          courseId: course.id,
          courseName: course.name,
          success: true,
          reason: "자동수강신청 성공",
          elapsedTime: 0,
        });
      } else {
        failed.push(course);

        newResults.push({
          courseId: course.id,
          courseName: course.name,
          success: false,
          reason: enoughSeats
            ? "개인 신청 가능 학점 초과"
            : "자동수강신청 모의 정원 초과",
          elapsedTime: 0,
        });
      }
    });

    let updatedBasket =
      basketCourses.filter(
        (course) =>
          !duplicateCourse(
            course,
            successful
          )
      );

    // 실패 과목은 우선 장바구니로 이동
    failed.forEach((course) => {
      if (
        !updatedBasket.some(
          (item) => item.id === course.id
        )
      ) {
        updatedBasket = [
          ...updatedBasket,
          course,
        ];
      }
    });

    setRegisteredCourses(successful);
    setBasketCourses(updatedBasket);
    setResults(newResults);
    setAutoProcessed(true);
    setTab("basket");

    const overflow =
      getTotalCredits(updatedBasket) >
      BASKET_LIMIT;

    setMessage(
      `자동수강신청 성공 ${successful.length}과목, 실패 ${failed.length}과목. 실패 과목은 장바구니로 이동했습니다.` +
      (
        overflow
          ? " 장바구니 30학점 초과분을 정리해 주세요."
          : ""
      )
    );
  }

  // 본수강신청 시작
  function startPractice() {
    if (phase !== "preparation") {
      return;
    }

    if (
      autoCourses.length > 0 &&
      !autoProcessed
    ) {
      setMessage(
        "자동수강신청 일괄 처리를 먼저 진행해 주세요."
      );
      return;
    }

    if (basketCredits > BASKET_LIMIT) {
      setMessage(
        "장바구니를 30학점 이하로 정리해 주세요."
      );
      return;
    }

    const targets =
      activeCourses.length > 0
        ? activeCourses
        : [
            ...autoCourses,
            ...basketCourses,
          ].filter(
            (course, index, array) =>
              array.findIndex(
                (item) =>
                  item.code === course.code
              ) === index
          );

    if (targets.length === 0) {
      setMessage(
        "시간표를 구성하거나 연습할 강의를 장바구니에 등록해 주세요."
      );
      return;
    }

    const seats: Record<string, number> = {};

    courses.forEach((course) => {
      const alreadyRegistered =
        registeredCourses.some(
          (item) => item.id === course.id
        );

      seats[course.id] = Math.max(
        0,
        course.capacity -
          course.enrolled -
          DIFFICULTY_SETTINGS[difficulty].reduction -
          (alreadyRegistered ? 1 : 0)
      );
    });

    setTargetCourses(targets);
    setRemainingSeats(seats);
    setTab("main");
    setSaved(false);
    setElapsed(0);
    setVerificationFailures(0);
    setPendingCourse(null);
    setSecondsLeft(countdownLength);

    setDeadline(
      Date.now() + countdownLength * 1000
    );

    setPhase("countdown");

    setMessage(
      "카운트다운이 종료되면 본수강신청이 시작됩니다."
    );
  }

  // 본수강신청 번호 인증창 열기
  function openVerification(course: Course) {
    if (
      phase !== "running" ||
      Date.now() >= deadline
    ) {
      setMessage(
        "현재는 수강신청 가능 시간이 아닙니다."
      );
      return;
    }

    if (pendingCourse) return;

    if (
      duplicateCourse(
        course,
        registeredCourses
      )
    ) {
      setMessage(
        "이미 신청한 교과목입니다."
      );
      return;
    }

    setPendingCourse(course);

    setVerificationCode(
      generateVerificationCode()
    );

    setVerificationInput("");
    setVerificationError("");
  }

  // 인증번호 새로고침
  function refreshVerificationCode() {
    setVerificationCode(
      generateVerificationCode()
    );

    setVerificationInput("");
    setVerificationError("");
  }

  function closeVerification() {
    setPendingCourse(null);
    setVerificationCode("");
    setVerificationInput("");
    setVerificationError("");
  }

  // 실제 모의 신청 처리
  // 반드시 번호 인증 성공 후 호출
  function registerCourse(course: Course) {
    if (
      phase !== "running" ||
      Date.now() >= deadline
    ) {
      setMessage(
        "수강신청 가능 시간이 종료되었습니다."
      );
      return;
    }

    let reason = "";
    let success = false;

    if (
      duplicateCourse(
        course,
        registeredCourses
      )
    ) {
      reason = "동일 교과목 중복 신청";
    } else if (
      findConflicts(
        course,
        registeredCourses
      ).length > 0
    ) {
      reason = "수업시간 충돌";
    } else if (
      registeredCredits + course.credits >
      profile.maxCredits
    ) {
      reason = "신청 가능 학점 초과";
    } else if (
      (remainingSeats[course.id] ?? 0) <= 0
    ) {
      reason = "모의 수강 정원 초과";
    } else {
      success = true;
      reason = "본수강신청 성공";

      setRegisteredCourses((previous) => [
        ...previous,
        course,
      ]);

      setRemainingSeats((previous) => ({
        ...previous,
        [course.id]: Math.max(
          0,
          (previous[course.id] ?? 0) - 1
        ),
      }));
    }

    const result: EnrollmentResult = {
      courseId: course.id,
      courseName: course.name,
      success,
      reason,
      elapsedTime: Math.min(
        practiceLength,
        Math.max(
          0,
          practiceLength -
            Math.ceil(
              (deadline - Date.now()) / 1000
            )
        )
      ),
    };

    setResults((previous) => [
      ...previous,
      result,
    ]);

    setMessage(
      `${course.name}: ${reason}`
    );
  }

  // 4자리 랜덤번호 검증
  function confirmVerification() {
    if (!pendingCourse) return;

    if (
      phase !== "running" ||
      Date.now() >= deadline
    ) {
      closeVerification();

      setMessage(
        "수강신청 가능 시간이 종료되었습니다."
      );

      return;
    }

    // 번호가 일치하지 않으면 신청 불가
    if (
      verificationInput !== verificationCode
    ) {
      setVerificationFailures(
        (previous) => previous + 1
      );

      setResults((previous) => [
        ...previous,
        {
          courseId: pendingCourse.id,
          courseName: pendingCourse.name,
          success: false,
          reason: "4자리 인증번호 불일치",
          elapsedTime: Math.min(
            practiceLength,
            Math.max(
              0,
              practiceLength -
                Math.ceil(
                  (deadline - Date.now()) / 1000
                )
            )
          ),
        },
      ]);

      setVerificationCode(
        generateVerificationCode()
      );

      setVerificationInput("");

      setVerificationError(
        "인증번호가 일치하지 않습니다. 새 번호를 다시 입력해 주세요."
      );

      return;
    }

    // 인증 성공 시에만 신청 가능
    registerCourse(pendingCourse);

    closeVerification();
  }

  // 단계별 신청 버튼
  function handleCourseAction(course: Course) {
    if (tab === "auto") {
      addAutoCourse(course);
    } else if (tab === "basket") {
      addBasketCourse(course);
    } else {
      openVerification(course);
    }
  }

  // 본수강신청 취소
  function cancelRegistration(course: Course) {
    if (
      phase !== "running" ||
      Date.now() >= deadline
    ) {
      return;
    }

    setRegisteredCourses((previous) =>
      previous.filter(
        (item) => item.id !== course.id
      )
    );

    setRemainingSeats((previous) => ({
      ...previous,
      [course.id]: Math.min(
        course.capacity,
        (previous[course.id] ?? 0) + 1
      ),
    }));

    setResults((previous) => [
      ...previous,
      {
        courseId: course.id,
        courseName: course.name,
        success: false,
        reason: "사용자 신청 취소",
        elapsedTime: elapsed,
      },
    ]);

    setMessage(
      `${course.name} 수강신청 취소 완료`
    );
  }

  // 연습 종료
  function finishPractice() {
    if (phase !== "running") return;

    setElapsed(
      Math.min(
        practiceLength,
        Math.max(
          0,
          practiceLength -
            Math.ceil(
              (deadline - Date.now()) / 1000
            )
        )
      )
    );

    closeVerification();
    setPhase("finished");

    setMessage(
      "수강신청 리허설이 종료되었습니다."
    );
  }

  const targetSuccessCount =
    targetCourses.filter((target) =>
      registeredCourses.some(
        (course) =>
          course.code === target.code
      )
    ).length;

  const successRate =
    targetCourses.length > 0
      ? Math.round(
          (
            targetSuccessCount /
            targetCourses.length
          ) * 100
        )
      : 0;

  // 연습 기록 저장
  function savePractice() {
    if (
      saved ||
      phase !== "finished"
    ) {
      return;
    }

    const unregisteredResults: EnrollmentResult[] =
      targetCourses
        .filter(
          (target) =>
            !registeredCourses.some(
              (course) =>
                course.code === target.code
            )
        )
        .filter(
          (target) =>
            !results.some(
              (result) =>
                result.courseId === target.id &&
                !result.success
            )
        )
        .map((course) => ({
          courseId: course.id,
          courseName: course.name,
          success: false,
          reason: "신청 미완료",
          elapsedTime: elapsed,
        }));

    const record: PracticeRecord = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      plan: activePlan,
      totalCourses: targetCourses.length,
      successCount: targetSuccessCount,
      failureCount:
        targetCourses.length -
        targetSuccessCount,
      successRate,
      totalCredits: registeredCredits,
      duration: elapsed,
      results: [
        ...results,
        ...unregisteredResults,
      ],
    };

    onSaveRecord(record);
    setSaved(true);

    setMessage(
      "수강신청 연습 기록을 저장했습니다."
    );
  }

  // 새 리허설
  function resetPractice() {
    if (
      !window.confirm(
        "현재 리허설을 초기화하시겠습니까?"
      )
    ) {
      return;
    }

    setTab("auto");
    setPhase("preparation");
    setAutoCourses([]);
    setBasketCourses([]);
    setRegisteredCourses([]);
    setTargetCourses([]);
    setAutoProcessed(false);
    setRemainingSeats({});
    setResults([]);
    setElapsed(0);
    setDeadline(0);
    setSecondsLeft(countdownLength);
    setVerificationFailures(0);
    setSaved(false);
    setMessage("");
    closeVerification();
  }

  function navigateSafely(page: Page) {
    if (
      phase === "running" ||
      phase === "countdown"
    ) {
      if (
        !window.confirm(
          "다른 메뉴로 이동하면 현재 연습이 종료됩니다. 이동하시겠습니까?"
        )
      ) {
        return;
      }
    }

    onNavigate(page);
  }

  const currentList =
    tab === "auto"
      ? autoCourses
      : tab === "basket"
        ? basketCourses
        : registeredCourses;

  return (
    <div className="rehearsal-page">

      {/* 페이지 제목 */}
      <section className="page-title-section">
        <span className="page-eyebrow">
          REAL ENROLLMENT REHEARSAL
        </span>

        <h1>수강신청 실전 리허설</h1>

        <p>
          한남대학교 실제 수강신청 절차를
          참고하여 예비수강신청부터
          본수강신청까지 연습하세요.
        </p>
      </section>

      {/* 타이머 배너 */}
      <section className="rehearsal-hero">
        <div>
          <span>
            HANNAM UNIVERSITY · 2026-2
          </span>

          <h2>
            {phase === "preparation"
              ? "수강신청을 준비하세요."
              : phase === "countdown"
                ? "잠시 후 신청이 시작됩니다."
                : phase === "running"
                  ? "본수강신청 진행 중"
                  : "수강신청 연습 종료"}
          </h2>

          <p>
            실제 학교 시스템과 연동되지 않는
            모의 수강신청 서비스입니다.
          </p>
        </div>

        <div className="rehearsal-timer">
          <Timer size={26} />

          <span>
            {phase === "running"
              ? "남은 신청 시간"
              : phase === "finished"
                ? "연습 종료"
                : "신청 시작까지"}
          </span>

          <strong>
            {formatTime(
              phase === "preparation"
                ? countdownLength
                : phase === "finished"
                  ? 0
                  : secondsLeft
            )}
          </strong>
        </div>
      </section>

      {/* 연습 환경 */}
      <section className="rehearsal-settings">
        <div className="section-heading">
          <div className="section-icon">
            <Timer size={24} />
          </div>

          <div>
            <h3>리허설 환경 설정</h3>
            <p>PRACTICE SETTINGS</p>
          </div>
        </div>

        <div className="profile-input-grid">
          <label>
            경쟁 난이도

            <select
              value={difficulty}
              disabled={
                phase !== "preparation" ||
                autoProcessed
              }
              onChange={(event) =>
                setDifficulty(
                  event.target.value as Difficulty
                )
              }
            >
              <option value="easy">
                초급 · 여유 있는 경쟁
              </option>

              <option value="normal">
                실전 · 일반적인 경쟁
              </option>

              <option value="hard">
                고난도 · 빠른 강의 마감
              </option>
            </select>
          </label>

          <label>
            시작 전 카운트다운

            <select
              disabled={
                phase !== "preparation"
              }
              value={countdownLength}
              onChange={(event) =>
                setCountdownLength(
                  Number(event.target.value)
                )
              }
            >
              <option value={10}>10초</option>
              <option value={30}>30초</option>
              <option value={60}>60초</option>
            </select>
          </label>

          <label>
            연습 제한 시간

            <select
              disabled={
                phase !== "preparation"
              }
              value={practiceLength}
              onChange={(event) =>
                setPracticeLength(
                  Number(event.target.value)
                )
              }
            >
              <option value={30}>30초</option>
              <option value={60}>1분</option>
              <option value={120}>2분</option>
              <option value={180}>3분</option>
            </select>
          </label>
        </div>

        <div className="rehearsal-controls">
          <button
            className="primary-button"
            disabled={
              phase !== "preparation"
            }
            onClick={startPractice}
          >
            <Play size={18} />
            본수강신청 시작
          </button>

          {phase === "running" && (
            <button onClick={finishPractice}>
              신청 종료
            </button>
          )}

          <button onClick={resetPractice}>
            <RotateCcw size={18} />
            초기화
          </button>
        </div>

        <div className="registration-guide">
          <ShieldCheck size={19} />

          <p>
            본수강신청에서는 모든 과목의
            신청 버튼을 누른 후 표시되는
            4자리 랜덤번호를 정확하게
            입력해야 합니다.
          </p>
        </div>
      </section>

      {/* 실제 한남대 화면 참고 레이아웃 */}
      <div className="registration-layout">

        {/* 왼쪽 사용자 정보 */}
        <aside className="registration-sidebar">
          <div className="registration-brand">
            <GraduationCap size={32} />

            <strong>
              HANNAM
              <br />
              COURSE FIT
            </strong>

            <span>모의 수강신청 시스템</span>
          </div>

          <h3>사용자 정보</h3>

          <table className="student-info-table">
            <tbody>
              {[
                ["년도/학기", "2026-2"],
                ["대학", "경상대학"],
                ["학과", profile.department],
                ["학번", `${profile.admissionYear}학번`],
                ["학년", `${profile.grade}학년`],
                ["직전학기 평점", profile.previousGpa.toFixed(2)],
                ["신청가능학점", `${profile.maxCredits}학점`],
                ["신청학점", `${registeredCredits}학점`],
                ["잔여학점", `${availableCredits}학점`],
              ].map(([label, value]) => (
                <tr key={label}>
                  <th>{label}</th>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <button
            onClick={() =>
              navigateSafely("timetable")
            }
          >
            <CalendarDays size={16} />
            시간표 보기
          </button>

          <button
            onClick={() =>
              navigateSafely("credits")
            }
          >
            <BookOpen size={16} />
            학점 현황 보기
          </button>

          <a
            className="registration-clock-link"
            href={
              "https://search.naver.com/search.naver?query=" +
              encodeURIComponent(
                "한남대학교 수강신청 서버시간"
              )
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            <Clock3 size={16} />
            네이버 서버시간 확인
            <ExternalLink size={13} />
          </a>
        </aside>

        {/* 수강신청 본문 */}
        <main className="registration-main">

          {/* 수강신청 메뉴 */}
          <nav className="registration-tabs">
            <button
              className={
                tab === "auto" ? "active" : ""
              }
              onClick={() => setTab("auto")}
            >
              <ClipboardList size={17} />
              자동수강신청
            </button>

            <button
              className={
                tab === "basket" ? "active" : ""
              }
              onClick={() => setTab("basket")}
            >
              <ShoppingCart size={17} />
              수강장바구니
            </button>

            <button
              className={
                tab === "main" ? "active" : ""
              }
              onClick={() => setTab("main")}
            >
              <Timer size={17} />
              본수강신청
            </button>
          </nav>

          {/* 단계별 이용 안내 */}
          <div className="registration-guide">
            <Info size={18} />

            {tab === "auto" ? (
              <p>
                자동수강신청은 최대 12학점까지
                등록할 수 있으며 수업시간이
                중복되는 과목은 등록할 수 없습니다.
                번호 인증은 필요하지 않습니다.
              </p>
            ) : tab === "basket" ? (
              <p>
                수강장바구니는 최대 30학점까지
                등록할 수 있습니다.
                시간표 중복 등록이 가능하며
                번호 인증은 필요하지 않습니다.
              </p>
            ) : (
              <p>
                본수강신청은 선착순 모의 경쟁
                방식입니다. 신청 버튼 클릭 후
                4자리 랜덤번호를 정확하게
                입력해야 신청이 처리됩니다.
              </p>
            )}
          </div>

          {/* 개설 강좌 조회 */}
          <section className="registration-search">
            <h3>※ 개설 강좌 조회</h3>

            <div className="registration-filters">
              <label>
                개설 학과

                <select
                  value={departmentFilter}
                  onChange={(event) =>
                    setDepartmentFilter(
                      event.target.value
                    )
                  }
                >
                  {departments.map((department) => (
                    <option
                      key={department}
                      value={department}
                    >
                      {department}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                학년

                <select
                  value={gradeFilter}
                  onChange={(event) =>
                    setGradeFilter(
                      event.target.value
                    )
                  }
                >
                  {[
                    "전체", "1", "2", "3", "4",
                  ].map((grade) => (
                    <option
                      key={grade}
                      value={grade}
                    >
                      {grade === "전체"
                        ? grade
                        : `${grade}학년`}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                이수구분

                <select
                  value={categoryFilter}
                  onChange={(event) =>
                    setCategoryFilter(
                      event.target.value
                    )
                  }
                >
                  {categories.map((category) => (
                    <option
                      key={category}
                      value={category}
                    >
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                과목명 / 학수번호

                <div className="registration-search-input">
                  <Search size={17} />

                  <input
                    value={keyword}
                    placeholder="강의 검색"
                    onChange={(event) =>
                      setKeyword(
                        event.target.value
                      )
                    }
                  />
                </div>
              </label>
            </div>
          </section>

          {/* 안내 메시지 */}
          {message && (
            <div
              className="course-message"
              role="status"
            >
              <Info size={18} />

              <span>{message}</span>

              <button
                onClick={() => setMessage("")}
                aria-label="안내 닫기"
              >
                ×
              </button>
            </div>
          )}

          {/* 개설 강좌 테이블 */}
          <section className="registration-course-section">
            <h3>
              ※ 개설 강좌 리스트
              <span>
                {" "}총 {filteredCourses.length}건
              </span>
            </h3>

            <div className="table-scroll">
              <table className="registration-table">
                <thead>
                  <tr>
                    <th>과목번호</th>
                    <th>과목명</th>
                    <th>분반</th>
                    <th>이수구분</th>
                    <th>학점</th>
                    <th>담당교수</th>
                    <th>요일·시간</th>
                    <th>강의실</th>

                    {tab === "main" && (
                      <th>모의 잔여석</th>
                    )}

                    <th>신청</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCourses.map((course) => {
                    const alreadyAdded =
                      currentList.some(
                        (item) =>
                          item.id === course.id
                      );

                    const disabled =
                      alreadyAdded ||
                      pendingCourse !== null ||
                      (
                        tab === "auto" &&
                        (
                          autoProcessed ||
                          phase !== "preparation"
                        )
                      ) ||
                      (
                        tab === "basket" &&
                        phase !== "preparation"
                      ) ||
                      (
                        tab === "main" &&
                        phase !== "running"
                      );

                    return (
                      <tr key={course.id}>
                        <td>{course.code}</td>

                        <td className="registration-course-name">
                          {course.name}
                        </td>

                        <td>
                          {course.section || "01"}
                        </td>

                        <td>{course.category}</td>
                        <td>{course.credits}</td>

                        <td>
                          {course.professor || "미정"}
                        </td>

                        <td>
                          {formatSchedule(course)}
                        </td>

                        <td>
                          {course.classroom || "미정"}
                        </td>

                        {tab === "main" && (
                          <td>
                            {phase === "preparation"
                              ? "-"
                              : remainingSeats[course.id] ?? 0}
                          </td>
                        )}

                        <td>
                          <button
                            className="registration-apply-button"
                            disabled={disabled}
                            onClick={() =>
                              handleCourseAction(course)
                            }
                          >
                            {alreadyAdded
                              ? "완료"
                              : "신청"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredCourses.length === 0 && (
              <div className="empty-state">
                검색 조건에 맞는 강의가 없습니다.
              </div>
            )}
          </section>

          {/* 신청 강의 목록 */}
          <section className="registration-selected-section">
            <h3>
              {tab === "auto"
                ? "※ 수강자동신청 리스트 (최대 12학점)"
                : tab === "basket"
                  ? "※ 수강장바구니 리스트 (최대 30학점)"
                  : "※ 수강신청 완료 리스트"}
            </h3>

            <div className="table-scroll">
              <table className="registration-table">
                <thead>
                  <tr>
                    <th>구분</th>
                    <th>과목번호</th>
                    <th>과목명</th>
                    <th>분반</th>
                    <th>이수구분</th>
                    <th>학점</th>
                    <th>담당교수</th>
                    <th>요일·시간</th>
                  </tr>
                </thead>

                <tbody>
                  {currentList.map((course) => (
                    <tr key={course.id}>
                      <td>
                        <button
                          className="registration-cancel-button"
                          disabled={
                            pendingCourse !== null ||
                            (
                              tab === "auto"
                                ? autoProcessed ||
                                  phase !== "preparation"
                                : tab === "basket"
                                  ? phase !== "preparation"
                                  : phase !== "running"
                            )
                          }
                          onClick={() => {
                            if (tab === "auto") {
                              setAutoCourses(
                                (previous) =>
                                  previous.filter(
                                    (item) =>
                                      item.id !==
                                      course.id
                                  )
                              );
                            } else if (tab === "basket") {
                              setBasketCourses(
                                (previous) =>
                                  previous.filter(
                                    (item) =>
                                      item.id !==
                                      course.id
                                  )
                              );
                            } else {
                              cancelRegistration(course);
                            }
                          }}
                        >
                          취소
                        </button>
                      </td>

                      <td>{course.code}</td>
                      <td>{course.name}</td>

                      <td>
                        {course.section || "01"}
                      </td>

                      <td>{course.category}</td>
                      <td>{course.credits}</td>
                      <td>{course.professor}</td>

                      <td>
                        {formatSchedule(course)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {currentList.length === 0 && (
              <p className="registration-empty">
                등록된 교과목이 없습니다.
              </p>
            )}

            <div className="registration-credit-total">
              신청학점 합계:

              <strong>
                {getTotalCredits(currentList)}
                {" "}학점
              </strong>

              <span>
                / 최대{" "}
                {tab === "auto"
                  ? AUTO_LIMIT
                  : tab === "basket"
                    ? BASKET_LIMIT
                    : profile.maxCredits}
                학점
              </span>
            </div>

            {tab === "auto" && (
              <button
                className="primary-button"
                disabled={
                  autoProcessed ||
                  autoCourses.length === 0 ||
                  phase !== "preparation"
                }
                onClick={
                  processAutoRegistration
                }
              >
                예비수강신청 종료 및
                자동신청 일괄 처리

                <ArrowRight size={17} />
              </button>
            )}

            {tab === "basket" && (
              <div className="basket-actions">
                <button
                  disabled={
                    phase !== "preparation"
                  }
                  onClick={() =>
                    importPlan(planA, "A")
                  }
                >
                  PLAN A 불러오기
                </button>

                <button
                  disabled={
                    phase !== "preparation"
                  }
                  onClick={() =>
                    importPlan(planB, "B")
                  }
                >
                  PLAN B 불러오기
                </button>
              </div>
            )}
          </section>

          {/* 본수강신청 장바구니 빠른 신청 */}
          {tab === "main" &&
            basketCourses.length > 0 && (
              <section className="registration-selected-section">
                <h3>
                  ※ 장바구니 빠른 신청
                </h3>

                <p>
                  장바구니에서 신청하더라도
                  본수강신청에서는 4자리
                  번호 인증이 필요합니다.
                </p>

                <div className="basket-quick-list">
                  {basketCourses.map((course) => (
                    <div
                      className="basket-quick-item"
                      key={course.id}
                    >
                      <div>
                        <strong>
                          {course.name}
                        </strong>

                        <p>
                          {course.category}
                          {" "}· {course.credits}학점
                        </p>

                        <p>
                          {formatSchedule(course)}
                        </p>

                        <span>
                          모의 잔여석:
                          {" "}
                          {phase === "preparation"
                            ? "-"
                            : remainingSeats[course.id] ?? 0}
                        </span>
                      </div>

                      <button
                        className="registration-apply-button"
                        disabled={
                          phase !== "running" ||
                          pendingCourse !== null ||
                          duplicateCourse(
                            course,
                            registeredCourses
                          )
                        }
                        onClick={() =>
                          openVerification(course)
                        }
                      >
                        <LockKeyhole size={14} />
                        신청
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
        </main>
      </div>

      {/* 신청 처리 기록 */}
      {results.length > 0 && (
        <section className="rehearsal-result-log">
          <div className="section-heading">
            <div className="section-icon">
              <ClipboardList size={24} />
            </div>

            <div>
              <h3>수강신청 처리 내역</h3>
              <p>REGISTRATION LOG</p>
            </div>
          </div>

          <div className="registration-log-list">
            {[...results]
              .reverse()
              .map((result, index) => (
                <div
                  className={
                    result.success
                      ? "registration-log-item success"
                      : "registration-log-item failure"
                  }
                  key={`${result.courseId}-${index}`}
                >
                  {result.success ? (
                    <CheckCircle2 size={20} />
                  ) : (
                    <XCircle size={20} />
                  )}

                  <div>
                    <strong>
                      {result.courseName}
                    </strong>

                    <p>{result.reason}</p>
                  </div>

                  <span>
                    {result.elapsedTime}초
                  </span>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* 최종 리허설 결과 */}
      {phase === "finished" && (
        <section className="rehearsal-final-result">
          <Trophy size={45} />

          <h2>수강신청 리허설 완료!</h2>

          <p>
            {DIFFICULTY_SETTINGS[difficulty].label}
            {" "}모드 · PLAN {activePlan}
          </p>

          <div className="rehearsal-result-grid">
            <div>
              <span>목표 과목 성공률</span>
              <strong>{successRate}%</strong>
            </div>

            <div>
              <span>목표 과목 신청 성공</span>

              <strong>
                {targetSuccessCount}
                /{targetCourses.length}
              </strong>
            </div>

            <div>
              <span>최종 신청 학점</span>
              <strong>
                {registeredCredits}학점
              </strong>
            </div>

            <div>
              <span>연습 소요 시간</span>
              <strong>{elapsed}초</strong>
            </div>

            <div>
              <span>번호 인증 실패</span>
              <strong>
                {verificationFailures}회
              </strong>
            </div>

            <div>
              <span>희망 과목 미신청</span>

              <strong>
                {targetCourses.length -
                  targetSuccessCount}과목
              </strong>
            </div>
          </div>

          <div className="registration-guide">
            <Info size={20} />

            <p>
              {verificationFailures > 0
                ? "번호 인증 오류가 발생했습니다. 숫자를 정확하고 빠르게 입력하는 연습이 필요합니다."
                : successRate === 100
                  ? "모든 목표 과목을 신청했습니다. 더 높은 난이도에서도 연습해 보세요."
                  : "신청 우선순위와 대체 강의를 확인하여 다시 연습해 보세요."}
            </p>
          </div>

          <button
            className="primary-button"
            disabled={saved}
            onClick={savePractice}
          >
            {saved
              ? "연습 기록 저장 완료"
              : "연습 결과 저장"}
          </button>

          <button
            disabled={!saved}
            onClick={() =>
              onNavigate("history")
            }
          >
            연습 기록 확인
            <ArrowRight size={17} />
          </button>

          <button onClick={resetPractice}>
            <RotateCcw size={17} />
            다시 연습하기
          </button>
        </section>
      )}

      {/* 4자리 랜덤번호 인증 팝업 */}
      {pendingCourse && phase === "running" && (
        <div
          className="verification-overlay"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(18, 30, 50, 0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <section
            className="verification-modal"
            role="dialog"
            aria-modal="true"
            aria-label="수강신청 번호 인증"
            style={{
              background: "#ffffff",
              color: "#203553",
              borderRadius: 14,
              width: "100%",
              maxWidth: 440,
              padding: 24,
              boxShadow:
                "0 20px 60px rgba(0,0,0,0.25)",
            }}
          >
            <div className="verification-header">
              <ShieldCheck size={25} />

              <h3>수강신청 번호 인증</h3>

              <button
                aria-label="인증창 닫기"
                onClick={closeVerification}
              >
                ×
              </button>
            </div>

            <div className="verification-body">
              <p className="verification-course">
                신청 과목:
                {" "}{pendingCourse.name}
              </p>

              <p>
                아래의 4자리 숫자를
                입력해 주세요.
              </p>

              {/* 랜덤 숫자 표시 */}
              <div
                className="verification-number"
                aria-label={
                  `인증번호 ${verificationCode
                    .split("")
                    .join(" ")}`
                }
                style={{
                  background:
                    "repeating-linear-gradient(45deg, #e9eaf2 0px, #e9eaf2 2px, #f5f5fa 2px, #f5f5fa 9px)",
                  padding: "20px 12px",
                  margin: "18px 0",
                  display: "flex",
                  justifyContent: "center",
                  gap: 16,
                  border: "1px solid #d4d7e2",
                  borderRadius: 6,
                  fontFamily: "monospace",
                  fontSize: 42,
                  fontWeight: 800,
                  letterSpacing: 3,
                  userSelect: "none",
                }}
              >
                {verificationCode
                  .split("")
                  .map((digit, index) => (
                    <span
                      key={index}
                      style={{
                        display: "inline-block",
                        transform: `rotate(${
                          [-8, 6, -5, 9][index]
                        }deg)`,
                      }}
                    >
                      {digit}
                    </span>
                  ))}
              </div>

              <button
                type="button"
                className="verification-refresh"
                onClick={refreshVerificationCode}
              >
                <RefreshCw size={16} />
                새로운 번호 받기
              </button>

              {/* 인증번호 입력 */}
              <form
                onSubmit={(event) => {
                  event.preventDefault();

                  if (
                    verificationInput.length === 4
                  ) {
                    confirmVerification();
                  }
                }}
              >
                <input
                  className="verification-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={4}
                  autoFocus
                  aria-label="4자리 인증번호 입력"
                  placeholder="4자리 숫자 입력"
                  value={verificationInput}
                  style={{
                    width: "100%",
                    margin: "14px 0",
                    padding: 14,
                    fontSize: 24,
                    textAlign: "center",
                    letterSpacing: 8,
                    border: "1px solid #cbd0df",
                    borderRadius: 6,
                    boxSizing: "border-box",
                  }}
                  onChange={(event) =>
                    setVerificationInput(
                      event.target.value
                        .replace(/[^0-9]/g, "")
                        .slice(0, 4)
                    )
                  }
                />

                {verificationError && (
                  <p
                    className="verification-error"
                    role="alert"
                    style={{
                      color: "#c03939",
                      fontSize: 14,
                    }}
                  >
                    {verificationError}
                  </p>
                )}

                <div className="verification-time">
                  <Timer size={17} />

                  남은 신청 시간:
                  {" "}
                  <strong>
                    {formatTime(secondsLeft)}
                  </strong>
                </div>

                <p>
                  현재 모의 잔여석:
                  {" "}
                  <strong>
                    {remainingSeats[
                      pendingCourse.id
                    ] ?? 0}석
                  </strong>
                </p>

                <div
                  className="verification-actions"
                  style={{
                    display: "flex",
                    gap: 10,
                    marginTop: 20,
                  }}
                >
                  <button
                    type="button"
                    onClick={closeVerification}
                    style={{
                      flex: 1,
                      padding: 12,
                    }}
                  >
                    취소
                  </button>

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={
                      verificationInput.length !== 4
                    }
                    style={{
                      flex: 2,
                      padding: 12,
                    }}
                  >
                    확인 및 수강신청
                  </button>
                </div>
              </form>
            </div>
          </section>
        </div>
      )}

      {/* 데이터 및 이용 안내 */}
      <section className="dashboard-notice">
        <AlertTriangle size={22} />

        <div>
          <strong>
            수강신청 리허설 이용 안내
          </strong>

          <p>
            본 서비스는 한남대학교 실제
            수강신청 절차를 참고한
            비공식 모의 연습 서비스입니다.
          </p>

          <p>
            자동수강신청과 장바구니 등록에는
            번호 인증이 필요하지 않으며,
            본수강신청에서만 4자리 랜덤번호
            인증을 진행합니다.
          </p>

          <p>
            수강 정원, 신청 인원, 좌석 감소
            속도 및 경쟁 난이도는 연습용
            모의 데이터입니다.
          </p>

          <p>
            자동신청 실패 과목의 장바구니
            이동으로 30학점을 초과하는 경우,
            본수강신청 시작 전에 정리해야
            합니다. 이는 코스핏의 모의 운영
            규칙입니다.
          </p>

          <p>
            실제 학교 서버와 연결되거나
            실제 교과목을 신청하지 않습니다.
          </p>
        </div>
      </section>
    </div>
  );
}

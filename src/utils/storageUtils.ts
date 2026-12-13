
import type {
  Course,
  PlanType,
  PracticeRecord,
  StudentProfile,
} from "../types";

const STORAGE_KEYS = {
  PLAN_A: "hannam-coursefit-plan-a",
  PLAN_B: "hannam-coursefit-plan-b",
  HISTORY: "hannam-coursefit-history",
  PROFILE: "hannam-coursefit-profile",
  MAX_CREDITS: "hannam-coursefit-max-credits",
  ACTIVE_PLAN: "hannam-coursefit-active-plan",
};

// 기본 학생 정보
export const DEFAULT_PROFILE: StudentProfile = {
  admissionYear: 2023,
  grade: 4,
  department: "경영정보학과",
  totalEarnedCredits: 0,
  departmentBasicCredits: 0,
  majorRequiredCredits: 0,
  majorElectiveCredits: 0,
  generalRequiredCredits: 0,
  generalElectiveCredits: 0,
  balancedGeneralCredits: 0,
  otherCredits: 0,
  previousGpa: 0,
  savedCredits: 0,
  maxCredits: 17,
  completedCourses: [],
  completedBalancedAreas: [],
  chapelCount: 0,
};

// 저장된 데이터 읽기
function readStorage<T>(
  key: string,
  fallback: T
): T {
  try {
    const value = localStorage.getItem(key);

    return value
      ? (JSON.parse(value) as T)
      : fallback;
  } catch {
    return fallback;
  }
}

// 데이터 저장
function writeStorage<T>(
  key: string,
  value: T
): void {
  localStorage.setItem(
    key,
    JSON.stringify(value)
  );
}

// 학생 정보 불러오기
export function loadProfile(): StudentProfile {
  const saved = readStorage<
    Partial<StudentProfile>
  >(
    STORAGE_KEYS.PROFILE,
    {}
  );

  return {
    ...DEFAULT_PROFILE,
    ...saved,
  };
}

// 학생 정보 저장
export function saveProfile(
  profile: StudentProfile
): void {
  writeStorage(
    STORAGE_KEYS.PROFILE,
    profile
  );
}

// 시간표 불러오기
export function loadPlan(
  plan: PlanType
): Course[] {
  return readStorage<Course[]>(
    plan === "A"
      ? STORAGE_KEYS.PLAN_A
      : STORAGE_KEYS.PLAN_B,
    []
  );
}

// 시간표 저장
export function savePlan(
  plan: PlanType,
  courses: Course[]
): void {
  writeStorage(
    plan === "A"
      ? STORAGE_KEYS.PLAN_A
      : STORAGE_KEYS.PLAN_B,
    courses
  );
}

// 현재 선택한 플랜 불러오기
export function loadActivePlan(): PlanType {
  return readStorage<PlanType>(
    STORAGE_KEYS.ACTIVE_PLAN,
    "A"
  );
}

// 현재 선택한 플랜 저장
export function saveActivePlan(
  plan: PlanType
): void {
  writeStorage(
    STORAGE_KEYS.ACTIVE_PLAN,
    plan
  );
}

// 연습 기록 불러오기
export function loadHistory(): PracticeRecord[] {
  return readStorage<PracticeRecord[]>(
    STORAGE_KEYS.HISTORY,
    []
  );
}

// 연습 기록 추가 및 저장
export function savePracticeRecord(
  record: PracticeRecord
): PracticeRecord[] {
  const history = loadHistory();

  const updated = [
    record,
    ...history.filter(
      (item) => item.id !== record.id
    ),
  ];

  writeStorage(
    STORAGE_KEYS.HISTORY,
    updated
  );

  return updated;
}

// 개별 연습 기록 삭제
export function deletePracticeRecord(
  id: string
): PracticeRecord[] {
  const updated = loadHistory().filter(
    (record) => record.id !== id
  );

  writeStorage(
    STORAGE_KEYS.HISTORY,
    updated
  );

  return updated;
}

// 전체 연습 기록 삭제
export function clearHistory(): void {
  localStorage.removeItem(
    STORAGE_KEYS.HISTORY
  );
}

// 최대 신청 학점 불러오기
export function loadMaxCredits(): number {
  return readStorage<number>(
    STORAGE_KEYS.MAX_CREDITS,
    17
  );
}

// 최대 신청 학점 저장
export function saveMaxCredits(
  credits: number
): void {
  writeStorage(
    STORAGE_KEYS.MAX_CREDITS,
    credits
  );
}

// 최초 학생 정보 설정 여부 확인
export function isProfileConfigured(): boolean {
  return readStorage<boolean>(
    "hannam-coursefit-profile-configured",
    false
  );
}

// 학생 정보 설정 완료 저장
export function completeProfileSetup(): void {
  writeStorage(
    "hannam-coursefit-profile-configured",
    true
  );
}


// 수업 요일
export type Day = "월" | "화" | "수" | "목" | "금";

// 이수 구분
export type CourseCategory =
  | "학부기초"
  | "전공필수"
  | "전공선택"
  | "교양필수"
  | "교양선택"
  | "균형교양"
  | "일반교양"
  | "일반선택";

// 시간표 구분
export type PlanType = "A" | "B";

// 수업 시간 정보
export interface ClassTime {
  day: Day;
  startTime: string;
  endTime: string;
}

// 강의 정보
export interface Course {
  id: string;
  code: string;
  name: string;
  professor: string;
  department: string;
  grade: number;
  category: CourseCategory;
  credits: number;
  classroom: string;
  schedule: ClassTime[];
  capacity: number;
  enrolled: number;
  section?: string;
  balancedArea?: string;
}

// 학생별 학점 관리 정보
export interface StudentProfile {
  admissionYear: number;
  grade: number;
  department: string;
  totalEarnedCredits: number;
  departmentBasicCredits: number;
  majorRequiredCredits: number;
  majorElectiveCredits: number;
  generalRequiredCredits: number;
  generalElectiveCredits: number;
  balancedGeneralCredits: number;
  otherCredits: number;
  previousGpa: number;
  savedCredits: number;
  maxCredits: number;
  completedCourses: string[];
  completedBalancedAreas: string[];
  chapelCount: number;
}

// 수강신청 결과
export interface EnrollmentResult {
  courseId: string;
  courseName: string;
  success: boolean;
  reason: string;
  elapsedTime: number;
}

// 수강신청 연습 기록
export interface PracticeRecord {
  id: string;
  date: string;
  plan: PlanType;
  totalCourses: number;
  successCount: number;
  failureCount: number;
  successRate: number;
  totalCredits: number;
  duration: number;
  results: EnrollmentResult[];
}

// 공휴일 정보
export interface Holiday {
  date: string;
  name: string;
  isHoliday: boolean;
}

// 웹앱 메뉴
export type Page =
  | "dashboard"
  | "courses"
  | "timetable"
  | "credits"
  | "recommendations"
  | "rehearsal"
  | "history";


import type { Course } from "../types";

// 한남대학교 2026학년도 2학기
// 경영정보학과 강의 데이터

// 수강 정원 및 신청 인원은 모의 데이터
// 실제 학교 수강신청 서버와 연동되지 않음

export const COURSES: Course[] = [

  // =====================================
  // 1학년 개설 강의
  // =====================================

  {
    id: "10239-04",
    code: "10239",
    section: "04",
    name: "경영학원론",
    professor: "서봉군",
    department: "경영정보학과",
    grade: 1,
    category: "학부기초",
    credits: 3,
    classroom: "050503-0",
    schedule: [
      {
        day: "월",
        startTime: "12:00",
        endTime: "14:50",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },

  {
    id: "23018-01",
    code: "23018",
    section: "01",
    name: "비즈니스프로그래밍기초",
    professor: "송희석",
    department: "경영정보학과",
    grade: 1,
    category: "전공필수",
    credits: 3,
    classroom: "050436-0",
    schedule: [
      {
        day: "수",
        startTime: "15:00",
        endTime: "17:50",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },

  {
    id: "23018-02",
    code: "23018",
    section: "02",
    name: "비즈니스프로그래밍기초",
    professor: "송희석",
    department: "경영정보학과",
    grade: 1,
    category: "전공필수",
    credits: 3,
    classroom: "050514-0",
    schedule: [
      {
        day: "화",
        startTime: "15:00",
        endTime: "17:50",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },

  {
    id: "23022-01",
    code: "23022",
    section: "01",
    name: "비즈니스통계",
    professor: "김재경",
    department: "경영정보학과",
    grade: 1,
    category: "전공필수",
    credits: 3,
    classroom: "560201-0",
    schedule: [
      {
        day: "화",
        startTime: "09:00",
        endTime: "11:50",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },

  // =====================================
  // 2학년 개설 강의
  // =====================================

  {
    id: "10990-01",
    code: "10990",
    section: "01",
    name: "데이터베이스",
    professor: "최진욱",
    department: "경영정보학과",
    grade: 2,
    category: "전공필수",
    credits: 3,
    classroom: "060326-0",
    schedule: [
      {
        day: "수",
        startTime: "15:00",
        endTime: "17:50",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },

  {
    id: "18458-01",
    code: "18458",
    section: "01",
    name: "객체지향시스템개발론",
    professor: "오소진",
    department: "경영정보학과",
    grade: 2,
    category: "전공선택",
    credits: 3,
    classroom: "050615-0",
    schedule: [
      {
        day: "월",
        startTime: "10:30",
        endTime: "11:45",
      },
      {
        day: "수",
        startTime: "10:30",
        endTime: "11:45",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },

  {
    id: "23033-01",
    code: "23033",
    section: "01",
    name: "비즈니스모델링",
    professor: "송희석",
    department: "경영정보학과",
    grade: 2,
    category: "전공선택",
    credits: 3,
    classroom: "050503-0",
    schedule: [
      {
        day: "목",
        startTime: "15:00",
        endTime: "17:50",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },

  {
    id: "25619-01",
    code: "25619",
    section: "01",
    name: "조직행동론",
    professor: "김재경",
    department: "경영정보학과",
    grade: 2,
    category: "전공선택",
    credits: 3,
    classroom: "050432-0",
    schedule: [
      {
        day: "목",
        startTime: "09:00",
        endTime: "11:50",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },

  // =====================================
  // 3학년 개설 강의
  // =====================================

  {
    id: "23020-01",
    code: "23020",
    section: "01",
    name: "글로벌기업가정신",
    professor: "허성호",
    department: "경영정보학과",
    grade: 3,
    category: "전공선택",
    credits: 3,
    classroom: "050503-0",
    schedule: [
      {
        day: "수",
        startTime: "09:00",
        endTime: "11:50",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },

  {
    id: "24404-01",
    code: "24404",
    section: "01",
    name: "정보시스템프로젝트캡스톤디자인",
    professor: "오소진",
    department: "경영정보학과",
    grade: 3,
    category: "전공선택",
    credits: 3,
    classroom: "050615-0",
    schedule: [
      {
        day: "화",
        startTime: "13:00",
        endTime: "15:50",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },

  {
    id: "25078-01",
    code: "25078",
    section: "01",
    name: "마케팅과딥러닝",
    professor: "최진욱",
    department: "경영정보학과",
    grade: 3,
    category: "전공선택",
    credits: 3,
    classroom: "050350-0",
    schedule: [
      {
        day: "화",
        startTime: "13:30",
        endTime: "14:45",
      },
      {
        day: "목",
        startTime: "13:30",
        endTime: "14:45",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },

  {
    id: "25079-01",
    code: "25079",
    section: "01",
    name: "디지털마케팅의이해",
    professor: "서봉군",
    department: "경영정보학과",
    grade: 3,
    category: "전공선택",
    credits: 3,
    classroom: "050503-0",
    schedule: [
      {
        day: "목",
        startTime: "10:30",
        endTime: "11:45",
      },
      {
        day: "금",
        startTime: "10:30",
        endTime: "11:45",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },

  {
    id: "26051-01",
    code: "26051",
    section: "01",
    name: "기술혁신과비즈니스응용",
    professor: "오소진",
    department: "경영정보학과",
    grade: 3,
    category: "전공선택",
    credits: 3,
    classroom: "050615-0",
    schedule: [
      {
        day: "월",
        startTime: "13:30",
        endTime: "14:45",
      },
      {
        day: "수",
        startTime: "13:30",
        endTime: "14:45",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },

  // =====================================
  // 4학년 개설 강의
  // =====================================

  {
    id: "14581-01",
    code: "14581",
    section: "01",
    name: "경영정보세미나",
    professor: "최진욱",
    department: "경영정보학과",
    grade: 4,
    category: "전공선택",
    credits: 3,
    classroom: "050350-0",
    schedule: [
      {
        day: "월",
        startTime: "15:00",
        endTime: "17:50",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },

  {
    id: "23044-01",
    code: "23044",
    section: "01",
    name: "프로젝트관리",
    professor: "오소진",
    department: "경영정보학과",
    grade: 4,
    category: "전공선택",
    credits: 3,
    classroom: "050432-0",
    schedule: [
      {
        day: "화",
        startTime: "10:30",
        endTime: "11:45",
      },
      {
        day: "금",
        startTime: "10:30",
        endTime: "11:45",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },

  {
    id: "23046-01",
    code: "23046",
    section: "01",
    name: "스마트비즈니스캡스톤디자인",
    professor: "신윤식",
    department: "경영정보학과",
    grade: 4,
    category: "전공선택",
    credits: 3,
    classroom: "050432-0",
    schedule: [
      {
        day: "화",
        startTime: "15:00",
        endTime: "17:50",
      },
    ],
    capacity: 40,
    enrolled: 35,
  },
];

// =====================================
// 전체 강의 데이터 불러오기
// 기존 App.tsx와 호환
// =====================================

export async function getCourses(): Promise<Course[]> {
  return COURSES.map((course) => ({
    ...course,
    schedule: course.schedule.map((time) => ({
      ...time,
    })),
  }));
}

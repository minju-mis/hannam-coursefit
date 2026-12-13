
import type { Course, ClassTime } from "../types";

// 시간을 분 단위로 변환
export function timeToMinutes(time: string): number {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

// 두 수업의 시간 충돌 검사
export function isTimeOverlap(
  first: ClassTime,
  second: ClassTime
): boolean {
  if (first.day !== second.day) {
    return false;
  }

  const firstStart = timeToMinutes(first.startTime);
  const firstEnd = timeToMinutes(first.endTime);
  const secondStart = timeToMinutes(second.startTime);
  const secondEnd = timeToMinutes(second.endTime);

  return (
    firstStart < secondEnd &&
    secondStart < firstEnd
  );
}

// 두 강의의 시간표 충돌 검사
export function hasCourseConflict(
  first: Course,
  second: Course
): boolean {
  return first.schedule.some((firstTime) =>
    second.schedule.some((secondTime) =>
      isTimeOverlap(firstTime, secondTime)
    )
  );
}

// 새로운 강의와 기존 강의의 충돌 확인
export function findConflicts(
  newCourse: Course,
  selectedCourses: Course[]
): Course[] {
  return selectedCourses.filter(
    (course) =>
      course.id !== newCourse.id &&
      hasCourseConflict(newCourse, course)
  );
}

// 전체 시간표 충돌 검사
export function getAllConflicts(
  courses: Course[]
) {
  const conflicts: {
    first: Course;
    second: Course;
  }[] = [];

  for (let i = 0; i < courses.length; i++) {
    for (let j = i + 1; j < courses.length; j++) {
      if (hasCourseConflict(courses[i], courses[j])) {
        conflicts.push({
          first: courses[i],
          second: courses[j],
        });
      }
    }
  }

  return conflicts;
}

// 전체 신청 학점 계산
export function getTotalCredits(
  courses: Course[]
): number {
  return courses.reduce(
    (total, course) => total + course.credits,
    0
  );
}

// 이수구분별 학점 계산
export function getCreditBreakdown(
  courses: Course[]
) {
  const result = {
    departmentBasic: 0,
    majorRequired: 0,
    majorElective: 0,
    generalRequired: 0,
    generalElective: 0,
    balancedGeneral: 0,
    generalOther: 0,
    other: 0,
  };

  courses.forEach((course) => {
    switch (course.category) {
      case "학부기초":
        result.departmentBasic += course.credits;
        break;

      case "전공필수":
        result.majorRequired += course.credits;
        break;

      case "전공선택":
        result.majorElective += course.credits;
        break;

      case "교양필수":
        result.generalRequired += course.credits;
        break;

      case "교양선택":
        result.generalElective += course.credits;
        break;

      case "균형교양":
        result.balancedGeneral += course.credits;
        break;

      case "일반교양":
        result.generalOther += course.credits;
        break;

      default:
        result.other += course.credits;
    }
  });

  return result;
}

// 남은 수강 가능 인원 계산
export function getRemainingSeats(
  course: Course
): number {
  return Math.max(
    0,
    course.capacity - course.enrolled
  );
}

// 정원 대비 신청 비율 계산
export function getEnrollmentRate(
  course: Course
): number {
  if (course.capacity <= 0) return 0;

  return Math.round(
    (course.enrolled / course.capacity) * 100
  );
}

// 수강신청 상태 확인
export function getCourseStatus(
  course: Course
): string {
  const remaining = getRemainingSeats(course);

  if (remaining === 0) return "신청 마감";
  if (remaining <= 3) return "마감 임박";

  return "신청 가능";
}

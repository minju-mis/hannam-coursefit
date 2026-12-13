
export interface RequiredCourse {
  name: string;
  credits: number;
  required: boolean;
  requiredCount?: number;
}

export interface GraduationRules {
  university: string;
  department: string;
  academicYear: number;
  semester: number;

  graduation: {
    supportedAdmissionYear: number;
    totalCredits: number;
    generalEducationCredits: number;
    commonGeneralCredits: number;
    entrepreneurshipCredits: number;
    balancedGeneralCredits: number;
    minimumBalancedAreas: number;
    majorRequiredCredits: number | null;
    majorElectiveCredits: number | null;
    departmentBasicCredits: number | null;
  };

  requiredCourses: RequiredCourse[];

  balancedGeneralAreas: string[];

  registration: {
    defaultMaxCredits: number;
    excellentStudentGpa: number;
    excellentStudentMaxCredits: number;
    creditSaveMaximum: number;
    preventDuplicateCourses: boolean;
    preventTimeConflict: boolean;
  };

  retake: {
    applicableFromYear: number;
    eligibleGrades: string[];
    maximumGrade: string;
    preventDuplicateCredit: boolean;
  };

  excludedFeatures: string[];
  source: string;
  notice: string;
}

export async function getGraduationRules():
  Promise<GraduationRules> {

  const response = await fetch(
    import.meta.env.BASE_URL + "graduationRules.json"
  );

  if (!response.ok) {
    throw new Error(
      "졸업 및 학점 기준을 불러오지 못했습니다."
    );
  }

  return await response.json();
}


import type { Holiday } from "../types";

// Nager.Date 공휴일 REST API
const HOLIDAY_API_URL =
  "https://nagerholidays.com/api/v4/Holidays";

// 대한민국 국가 코드
const COUNTRY_CODE = "KR";

// 외부 API 응답 데이터 형식
interface NagerHoliday {
  date: string;
  name: string;
  countryCode: string;
  nationalHoliday: boolean;
  subdivisionCodes: string[] | null;
  holidayTypes: string[];
}

// 공휴일 명칭 한글 변환
const HOLIDAY_NAMES: Record<string, string> = {
  "New Year's Day": "신정",
  "Korean New Year": "설날",
  "Lunar New Year": "설날",
  "Seollal": "설날",
  "Independence Movement Day": "삼일절",
  "Children's Day": "어린이날",
  "Buddha's Birthday": "부처님오신날",
  "Memorial Day": "현충일",
  "Liberation Day": "광복절",
  "National Liberation Day": "광복절",
  "Chuseok": "추석",
  "National Foundation Day": "개천절",
  "Hangul Day": "한글날",
  "Hangeul Day": "한글날",
  "Christmas Day": "성탄절",
  "Christmas": "성탄절",
};

// 공휴일 이름 변환
function translateHoliday(name: string): string {
  return HOLIDAY_NAMES[name] ?? name;
}

// 한국 표준시 기준 날짜 반환
export function getKoreanDate(
  date: Date = new Date()
): string {
  const parts = new Intl.DateTimeFormat(
    "en-US",
    {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }
  ).formatToParts(date);

  const year = parts.find(
    (part) => part.type === "year"
  )?.value;

  const month = parts.find(
    (part) => part.type === "month"
  )?.value;

  const day = parts.find(
    (part) => part.type === "day"
  )?.value;

  return `${year}-${month}-${day}`;
}

// 연도별 실제 공휴일 조회
export async function getYearHolidays(
  year: number
): Promise<Holiday[]> {
  const url =
    `${HOLIDAY_API_URL}/${COUNTRY_CODE}/${year}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `공휴일 API 호출 실패: ${response.status}`
    );
  }

  const data: NagerHoliday[] =
    await response.json();

  if (!Array.isArray(data)) {
    throw new Error(
      "공휴일 데이터 형식이 올바르지 않습니다."
    );
  }

  const holidays: Holiday[] = data
    .filter(
      (item) =>
        item.countryCode === "KR" &&
        item.nationalHoliday &&
        item.holidayTypes.includes("Public")
    )
    .map((item) => ({
      date: item.date,
      name: translateHoliday(item.name),
      isHoliday: true,
    }));

  console.log(
    "[Nager.Date API] 공휴일 조회 성공",
    holidays
  );

  return holidays;
}

// 특정 월의 공휴일 조회
export async function getHolidays(
  year: number,
  month: number
): Promise<Holiday[]> {
  const holidays =
    await getYearHolidays(year);

  const monthPrefix =
    `${year}-${String(month).padStart(2, "0")}`;

  return holidays.filter(
    (holiday) =>
      holiday.date.startsWith(monthPrefix)
  );
}

// 오늘의 공휴일 여부 확인
export async function getTodayHoliday():
  Promise<Holiday | null> {

  const today = getKoreanDate();

  const [year, month] =
    today.split("-").map(Number);

  const holidays =
    await getHolidays(year, month);

  return holidays.find(
    (holiday) =>
      holiday.date === today &&
      holiday.isHoliday
  ) ?? null;
}

// 다음 공휴일 조회
export async function getNextHoliday():
  Promise<Holiday | null> {

  const today = getKoreanDate();

  const year =
    Number(today.split("-")[0]);

  const holidays =
    await getYearHolidays(year);

  const nextHoliday = holidays
    .filter(
      (holiday) => holiday.date > today
    )
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date)
    )[0];

  if (nextHoliday) {
    return nextHoliday;
  }

  // 해당 연도에 남은 공휴일이 없으면
  // 다음 연도의 공휴일 조회
  const nextYearHolidays =
    await getYearHolidays(year + 1);

  return nextYearHolidays.sort(
    (a, b) =>
      a.date.localeCompare(b.date)
  )[0] ?? null;
}

// 다음 공휴일까지 남은 날짜 계산
export function getHolidayDday(
  holidayDate: string
): number {
  const today = getKoreanDate();

  const todayTime =
    new Date(`${today}T00:00:00+09:00`)
      .getTime();

  const holidayTime =
    new Date(`${holidayDate}T00:00:00+09:00`)
      .getTime();

  return Math.max(
    0,
    Math.round(
      (holidayTime - todayTime) /
      (1000 * 60 * 60 * 24)
    )
  );
}

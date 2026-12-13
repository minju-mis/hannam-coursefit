
import { useEffect, useState } from "react";

import {
  CalendarDays,
  Calendar,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Clock,
  ExternalLink,
} from "lucide-react";

import {
  getYearHolidays,
  getKoreanDate,
  getHolidayDday,
} from "../services/holidayApi";

import type { Holiday } from "../types";

export default function HolidayCalendar() {
  const [holidays, setHolidays] =
    useState<Holiday[]>([]);

  const [today, setToday] =
    useState(getKoreanDate());

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [retry, setRetry] =
    useState(0);

  const year = Number(today.slice(0, 4));

  // 날짜 자동 갱신
  useEffect(() => {
    const timer = window.setInterval(() => {
      setToday(getKoreanDate());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  // 실제 외부 API 데이터 조회
  useEffect(() => {
    let cancelled = false;

    async function loadHolidays() {
      setLoading(true);
      setError("");

      try {
        const results = await Promise.all([
          getYearHolidays(year),
          getYearHolidays(year + 1),
        ]);

        const combined = results.flat();

        const unique = Array.from(
          new Map(
            combined.map((holiday) => [
              `${holiday.date}-${holiday.name}`,
              holiday,
            ])
          ).values()
        );

        unique.sort((a, b) =>
          a.date.localeCompare(b.date)
        );

        if (!cancelled) {
          setHolidays(unique);
        }
      } catch {
        if (!cancelled) {
          setError(
            "공휴일 정보를 불러오지 못했습니다."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadHolidays();

    return () => {
      cancelled = true;
    };
  }, [year, retry]);

  // 오늘의 공휴일 확인
  const todayHolidays = holidays.filter(
    (holiday) =>
      holiday.date === today &&
      holiday.isHoliday
  );

  // 앞으로 다가오는 공휴일
  const upcomingHolidays = holidays
    .filter(
      (holiday) =>
        holiday.date > today &&
        holiday.isHoliday
    )
    .slice(0, 5);

  const nextHoliday = upcomingHolidays[0];

  // 날짜를 한국어로 변환
  function formatDate(date: string) {
    return new Intl.DateTimeFormat(
      "ko-KR",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "long",
        timeZone: "Asia/Seoul",
      }
    ).format(
      new Date(`${date}T00:00:00+09:00`)
    );
  }

  return (
    <section className="holiday-calendar-card">

      {/* 제목 */}
      <div className="section-heading">
        <div className="holiday-section-icon">
          <CalendarDays size={25} />
        </div>

        <div>
          <h3>실시간 공휴일 정보</h3>
          <p>PUBLIC HOLIDAY INFORMATION</p>
        </div>
      </div>

      {/* 로딩 화면 */}
      {loading ? (
        <div className="holiday-loading">
          <RefreshCw
            size={24}
            className="loading-spinner"
          />

          <p>
            실제 공휴일 데이터를
            불러오고 있습니다.
          </p>
        </div>
      ) : error ? (
        <div className="holiday-error">
          <AlertCircle size={22} />

          <p>{error}</p>

          <button
            className="secondary-button"
            onClick={() =>
              setRetry((previous) => previous + 1)
            }
          >
            <RefreshCw size={16} />
            다시 불러오기
          </button>
        </div>
      ) : (
        <>
          {/* API 연결 상태 */}
          <div className="holiday-api-success">
            <CheckCircle2 size={16} />
            Nager.Date API 조회 성공
          </div>

          {/* 오늘 날짜 */}
          <div className="holiday-today">
            <span>오늘의 날짜</span>

            <h3>{formatDate(today)}</h3>

            <p>
              {todayHolidays.length > 0
                ? `오늘은 ${todayHolidays
                    .map((holiday) => holiday.name)
                    .join(", ")}입니다.`
                : "오늘은 공휴일이 아닙니다."}
            </p>
          </div>

          {/* 다음 공휴일 */}
          {nextHoliday && (
            <div className="next-holiday-card">
              <div>
                <span>다가오는 공휴일</span>

                <h2>{nextHoliday.name}</h2>

                <p>
                  {formatDate(nextHoliday.date)}
                </p>
              </div>

              <div className="holiday-dday">
                <Clock size={20} />

                <strong>
                  D-{getHolidayDday(
                    nextHoliday.date
                  )}
                </strong>
              </div>
            </div>
          )}

          {/* 향후 공휴일 일정 */}
          <div className="holiday-list">
            <h4>다가오는 공휴일 일정</h4>

            {upcomingHolidays.map((holiday) => (
              <div
                key={`${holiday.date}-${holiday.name}`}
                className="holiday-list-item"
              >
                <div className="holiday-list-icon">
                  <Calendar size={20} />
                </div>

                <div className="holiday-list-info">
                  <strong>{holiday.name}</strong>

                  <span>
                    {formatDate(holiday.date)}
                  </span>
                </div>

                <span className="holiday-list-dday">
                  D-{getHolidayDday(holiday.date)}
                </span>
              </div>
            ))}

            {upcomingHolidays.length === 0 && (
              <p>
                조회된 향후 공휴일이 없습니다.
              </p>
            )}
          </div>
        </>
      )}

      {/* API 출처 및 새로고침 */}
      <div className="holiday-source">
        <div>
          <span>실제 외부 API 데이터</span>

          <a
            href="https://nager.date/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Nager.Date Open API
            <ExternalLink size={12} />
          </a>
        </div>

        <button
          className="holiday-refresh-button"
          disabled={loading}
          onClick={() =>
            setRetry((previous) => previous + 1)
          }
          title="공휴일 데이터 새로고침"
          aria-label="공휴일 데이터 새로고침"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      <p className="holiday-disclaimer">
        공휴일 정보는 외부 API 기준이며,
        한남대학교의 공식 학사일정 및
        수강신청 일정과는 다를 수 있습니다.
      </p>
    </section>
  );
}

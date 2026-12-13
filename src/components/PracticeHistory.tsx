
import { useState } from "react";

import {
  History,
  Trophy,
  Timer,
  Target,
  TrendingUp,
  BookOpen,
  Trash2,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Download,
  ShieldCheck,
  Lightbulb,
  ArrowUpRight,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import type {
  PracticeRecord,
  Page,
} from "../types";

interface PracticeHistoryProps {
  history: PracticeRecord[];
  onDeleteRecord: (id: string) => void;
  onClearHistory: () => void;
  onNavigate: (page: Page) => void;
}

const CHART_COLORS = [
  "#8B83BF",
  "#80BFAE",
  "#E4AA83",
  "#91AECF",
  "#D88E9F",
  "#B6B9C8",
  "#C2A9D8",
];

export default function PracticeHistory({
  history,
  onDeleteRecord,
  onClearHistory,
  onNavigate,
}: PracticeHistoryProps) {
  const [expandedId, setExpandedId] =
    useState<string | null>(null);

  const [planFilter, setPlanFilter] =
    useState("all");

  const filteredHistory = history.filter(
    (record) =>
      planFilter === "all" ||
      record.plan === planFilter
  );

  const totalPractices =
    filteredHistory.length;

  // 평균 목표 과목 성공률
  const averageSuccessRate =
    totalPractices > 0
      ? Math.round(
          filteredHistory.reduce(
            (sum, record) =>
              sum + record.successRate,
            0
          ) / totalPractices
        )
      : 0;

  // 최고 성공률
  const bestSuccessRate =
    totalPractices > 0
      ? Math.max(
          ...filteredHistory.map(
            (record) => record.successRate
          )
        )
      : 0;

  // 평균 신청 소요 시간
  const averageDuration =
    totalPractices > 0
      ? Math.round(
          filteredHistory.reduce(
            (sum, record) =>
              sum + record.duration,
            0
          ) / totalPractices
        )
      : 0;

  // 평균 최종 신청 학점
  const averageCredits =
    totalPractices > 0
      ? (
          filteredHistory.reduce(
            (sum, record) =>
              sum + record.totalCredits,
            0
          ) / totalPractices
        ).toFixed(1)
      : "0";

  // 전체 신청 처리 기록
  const allResults =
    filteredHistory.flatMap(
      (record) => record.results
    );

  // 4자리 랜덤번호 인증 실패 횟수
  const verificationFailures =
    allResults.filter((result) =>
      result.reason.includes("인증번호")
    ).length;

  // 신청 취소는 실패 통계에서 제외
  const failedResults =
    allResults.filter(
      (result) =>
        !result.success &&
        !result.reason.includes("사용자 신청 취소")
    );

  // 실패 원인별 통계
  const failureCounts: Record<string, number> =
    {};

  failedResults.forEach((result) => {
    let category = "기타";

    if (result.reason.includes("인증번호")) {
      category = "번호 인증 오류";
    } else if (result.reason.includes("정원")) {
      category = "수강 정원 초과";
    } else if (result.reason.includes("충돌")) {
      category = "시간표 충돌";
    } else if (result.reason.includes("학점")) {
      category = "신청 학점 초과";
    } else if (result.reason.includes("중복")) {
      category = "교과목 중복 신청";
    } else if (result.reason.includes("미완료")) {
      category = "신청 미완료";
    }

    failureCounts[category] =
      (failureCounts[category] ?? 0) + 1;
  });

  const failureChartData =
    Object.entries(failureCounts)
      .map(([name, value]) => ({
        name,
        value,
      }))
      .sort((a, b) => b.value - a.value);

  const mostCommonFailure =
    failureChartData[0]?.name ?? "";

  // 연습 기록을 시간순으로 정렬
  const chronologicalHistory = [
    ...filteredHistory,
  ].sort(
    (a, b) =>
      new Date(a.date).getTime() -
      new Date(b.date).getTime()
  );

  // 성공률 변화 그래프 데이터
  const performanceChartData =
    chronologicalHistory.map(
      (record, index) => ({
        name: `${index + 1}회차`,
        successRate: record.successRate,
        duration: record.duration,
        credits: record.totalCredits,
        verificationErrors:
          record.results.filter((result) =>
            result.reason.includes("인증번호")
          ).length,
      })
    );

  // 첫 연습과 최근 연습 비교
  const firstRecord =
    chronologicalHistory[0];

  const latestRecord =
    chronologicalHistory[
      chronologicalHistory.length - 1
    ];

  const improvement =
    totalPractices >= 2
      ? latestRecord.successRate -
        firstRecord.successRate
      : 0;

  function formatDate(date: string) {
    return new Date(date).toLocaleString(
      "ko-KR",
      {
        timeZone: "Asia/Seoul",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  }

  function formatDuration(seconds: number) {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return minutes > 0
      ? `${minutes}분 ${remaining}초`
      : `${remaining}초`;
  }

  function handleDelete(id: string) {
    if (
      window.confirm(
        "해당 수강신청 연습 기록을 삭제하시겠습니까?"
      )
    ) {
      onDeleteRecord(id);
    }
  }

  function handleClear() {
    if (
      window.confirm(
        "모든 수강신청 연습 기록을 삭제하시겠습니까? 삭제한 기록은 복구할 수 없습니다."
      )
    ) {
      onClearHistory();
      setExpandedId(null);
    }
  }

  // CSV 파일 다운로드
  function downloadHistory() {
    const rows = [
      [
        "연습 날짜",
        "플랜",
        "목표 과목 수",
        "성공 과목 수",
        "미신청 과목 수",
        "성공률",
        "신청 학점",
        "소요 시간(초)",
        "번호 인증 오류 횟수",
      ],

      ...filteredHistory.map((record) => [
        formatDate(record.date),
        `PLAN ${record.plan}`,
        record.totalCourses,
        record.successCount,
        record.failureCount,
        `${record.successRate}%`,
        record.totalCredits,
        record.duration,
        record.results.filter((result) =>
          result.reason.includes("인증번호")
        ).length,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(
              /"/g,
              '""'
            )}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csv],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download =
      "hannam-coursefit-practice-history.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  // 실패 원인에 따른 개선 전략
  function getImprovementAdvice() {
    switch (mostCommonFailure) {
      case "번호 인증 오류":
        return "4자리 숫자를 빠르고 정확하게 입력하는 연습이 필요합니다. 숫자 입력 후 확인 버튼을 누르거나 Enter 키를 사용하는 방법을 연습해 보세요.";

      case "수강 정원 초과":
        return "반드시 수강해야 하는 과목을 먼저 신청하고, 경쟁이 높은 과목은 우선순위를 높여 보세요. PLAN B에 대체 과목을 준비하는 것도 중요합니다.";

      case "시간표 충돌":
        return "수강신청 전에 나의 시간표에서 수업시간 충돌 여부를 확인하세요. 장바구니에 담긴 대체 강의도 함께 검토해 보세요.";

      case "신청 학점 초과":
        return "개인별 신청 가능 학점을 정확히 확인하고, 필수 교과목과 부족 학점을 우선적으로 고려해 수강 계획을 구성하세요.";

      case "교과목 중복 신청":
        return "동일 교과목의 다른 분반이 이미 신청되어 있는지 확인하세요. 필요한 경우 기존 신청을 취소한 뒤 다른 분반을 신청하세요.";

      case "신청 미완료":
        return "수강신청 전에 장바구니와 신청 우선순위를 정리하고, 제한 시간 내에 희망 과목을 신청하는 연습을 반복해 보세요.";

      default:
        return averageSuccessRate === 100
          ? "모든 목표 과목을 성공적으로 신청했습니다. 더 높은 경쟁 난이도에서도 연습해 보세요."
          : "신청 우선순위와 대체 시간표를 준비하여 반복적으로 연습해 보세요.";
    }
  }

  return (
    <div className="practice-history-page">

      {/* 페이지 제목 */}
      <section className="page-title-section">
        <span className="page-eyebrow">
          PRACTICE HISTORY & ANALYTICS
        </span>

        <h1>나의 수강신청 연습 기록</h1>

        <p>
          수강신청 성공률과 실패 원인을
          분석하고 더 나은 수강신청
          전략을 준비하세요.
        </p>
      </section>

      {/* 메인 배너 */}
      <section className="history-hero">
        <div>
          <span>YOUR REGISTRATION JOURNEY</span>

          <h2>
            연습할수록 더 완벽해지는
            <br />
            나의 수강신청
          </h2>

          <p>
            반복적인 실전 연습을 통해
            자신에게 맞는 수강신청 전략을
            찾아보세요.
          </p>
        </div>

        <Trophy size={70} />
      </section>

      {/* 필터 및 관리 */}
      <section className="history-toolbar">
        <div className="plan-switch">
          {[
            { id: "all", label: "전체 기록" },
            { id: "A", label: "PLAN A" },
            { id: "B", label: "PLAN B" },
          ].map((item) => (
            <button
              key={item.id}
              className={
                planFilter === item.id
                  ? "active"
                  : ""
              }
              onClick={() =>
                setPlanFilter(item.id)
              }
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="history-actions">
          <button
            disabled={
              filteredHistory.length === 0
            }
            onClick={downloadHistory}
          >
            <Download size={17} />
            기록 다운로드
          </button>

          <button
            disabled={history.length === 0}
            onClick={handleClear}
          >
            <Trash2 size={17} />
            전체 기록 삭제
          </button>
        </div>
      </section>

      {/* 연습 기록 없음 */}
      {totalPractices === 0 ? (
        <section className="empty-state">
          <History size={50} />

          <h3>아직 표시할 연습 기록이 없습니다.</h3>

          <p>
            수강신청 리허설을 완료하고
            결과를 저장하면 이곳에서
            연습 기록을 확인할 수 있습니다.
          </p>

          <button
            className="primary-button"
            onClick={() =>
              onNavigate("rehearsal")
            }
          >
            <Timer size={18} />
            수강신청 연습하기
          </button>
        </section>
      ) : (
        <>

          {/* 핵심 통계 */}
          <section className="history-stats">
            {[
              {
                label: "총 연습 횟수",
                value: totalPractices,
                unit: "회",
                icon: History,
                color: "lavender",
              },
              {
                label: "평균 성공률",
                value: averageSuccessRate,
                unit: "%",
                icon: Target,
                color: "mint",
              },
              {
                label: "최고 성공률",
                value: bestSuccessRate,
                unit: "%",
                icon: Trophy,
                color: "peach",
              },
              {
                label: "평균 소요 시간",
                value: averageDuration,
                unit: "초",
                icon: Timer,
                color: "blue",
              },
              {
                label: "평균 신청 학점",
                value: averageCredits,
                unit: "학점",
                icon: BookOpen,
                color: "lavender",
              },
              {
                label: "번호 인증 오류",
                value: verificationFailures,
                unit: "회",
                icon: ShieldCheck,
                color: "peach",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <article
                  className="stat-card"
                  key={item.label}
                >
                  <div
                    className={
                      `stat-icon ${item.color}`
                    }
                  >
                    <Icon size={24} />
                  </div>

                  <span className="stat-label">
                    {item.label}
                  </span>

                  <div className="stat-value">
                    {item.value}

                    <span>{item.unit}</span>
                  </div>
                </article>
              );
            })}
          </section>

          {/* 실력 향상 분석 */}
          {totalPractices >= 2 && (
            <section className="improvement-card">
              <TrendingUp size={32} />

              <div>
                <h3>나의 수강신청 변화</h3>

                <p>
                  첫 연습 성공률
                  {" "}{firstRecord.successRate}%
                  {" "}→ 최근 연습 성공률
                  {" "}{latestRecord.successRate}%
                </p>

                <strong>
                  {improvement > 0
                    ? `성공률 ${improvement}%p 향상`
                    : improvement < 0
                      ? `성공률 ${Math.abs(improvement)}%p 감소`
                      : "성공률 유지"}
                </strong>

                <p>
                  연습 난이도와 목표 과목이
                  다르면 결과도 달라질 수
                  있습니다.
                </p>
              </div>
            </section>
          )}

          {/* 성공률 그래프 */}
          <section className="history-chart-card">
            <div className="section-heading">
              <div className="section-icon">
                <TrendingUp size={24} />
              </div>

              <div>
                <h3>수강신청 성공률 변화</h3>
                <p>SUCCESS RATE TREND</p>
              </div>
            </div>

            <ResponsiveContainer
              width="100%"
              height={300}
            >
              <LineChart
                data={performanceChartData}
                margin={{
                  top: 20,
                  right: 20,
                  left: 0,
                  bottom: 10,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E7EAF1"
                />

                <XAxis dataKey="name" />

                <YAxis
                  domain={[0, 100]}
                  unit="%"
                />

                <Tooltip />
                <Legend />

                <Line
                  type="monotone"
                  dataKey="successRate"
                  name="목표 과목 성공률"
                  stroke="#8B83BF"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </section>

          {/* 소요 시간 그래프 */}
          <section className="history-chart-card">
            <div className="section-heading">
              <div className="section-icon">
                <Timer size={24} />
              </div>

              <div>
                <h3>회차별 수강신청 소요 시간</h3>
                <p>REGISTRATION DURATION</p>
              </div>
            </div>

            <ResponsiveContainer
              width="100%"
              height={280}
            >
              <BarChart
                data={performanceChartData}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E7EAF1"
                />

                <XAxis dataKey="name" />
                <YAxis unit="초" />
                <Tooltip />
                <Legend />

                <Bar
                  dataKey="duration"
                  name="연습 소요 시간"
                  fill="#80BFAE"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>

            <p className="credit-notice">
              소요 시간이 짧다고 반드시
              좋은 결과를 의미하지는 않습니다.
              신청 성공률과 함께 확인하세요.
            </p>
          </section>

          {/* 번호 인증 오류 그래프 */}
          <section className="history-chart-card">
            <div className="section-heading">
              <div className="section-icon">
                <ShieldCheck size={24} />
              </div>

              <div>
                <h3>4자리 번호 인증 정확도 관리</h3>
                <p>VERIFICATION ERROR TREND</p>
              </div>
            </div>

            <ResponsiveContainer
              width="100%"
              height={260}
            >
              <BarChart
                data={performanceChartData}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E7EAF1"
                />

                <XAxis dataKey="name" />

                <YAxis
                  allowDecimals={false}
                  unit="회"
                />

                <Tooltip />
                <Legend />

                <Bar
                  dataKey="verificationErrors"
                  name="번호 인증 실패 횟수"
                  fill="#E4AA83"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>

            <div className="registration-guide">
              <ShieldCheck size={20} />

              <p>
                본수강신청에서는 4자리
                랜덤번호 입력 과정에서도
                경쟁이 계속됩니다.
                정확하고 빠른 입력을
                반복적으로 연습하세요.
              </p>
            </div>
          </section>

          {/* 실패 원인 분석 */}
          <section className="history-chart-card">
            <div className="section-heading">
              <div className="section-icon">
                <AlertTriangle size={24} />
              </div>

              <div>
                <h3>수강신청 실패 원인 분석</h3>
                <p>FAILURE ANALYSIS</p>
              </div>
            </div>

            {failureChartData.length > 0 ? (
              <>
                <ResponsiveContainer
                  width="100%"
                  height={300}
                >
                  <PieChart>
                    <Pie
                      data={failureChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={100}
                      paddingAngle={3}
                    >
                      {failureChartData.map(
                        (item, index) => (
                          <Cell
                            key={item.name}
                            fill={
                              CHART_COLORS[
                                index %
                                CHART_COLORS.length
                              ]
                            }
                          />
                        )
                      )}
                    </Pie>

                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>

                <div className="failure-summary">
                  {failureChartData.map(
                    (item, index) => (
                      <div
                        className="credit-distribution-item"
                        key={item.name}
                      >
                        <div className="credit-distribution-label">
                          <span>{item.name}</span>

                          <strong>
                            {item.value}회
                          </strong>
                        </div>

                        <div className="credit-progress-track">
                          <div
                            className="credit-progress-fill"
                            style={{
                              width: `${
                                item.value /
                                failedResults.length *
                                100
                              }%`,

                              backgroundColor:
                                CHART_COLORS[
                                  index %
                                  CHART_COLORS.length
                                ],
                            }}
                          />
                        </div>
                      </div>
                    )
                  )}
                </div>
              </>
            ) : (
              <div className="empty-state">
                <CheckCircle2 size={40} />

                <h3>기록된 실패 시도가 없습니다.</h3>

                <p>
                  더 높은 난이도에서
                  연습해 보세요.
                </p>
              </div>
            )}

            <p className="credit-notice">
              실패 원인 통계는 최종 미신청
              과목 수가 아니라 개별 실패
              시도 횟수를 기준으로 집계합니다.
            </p>
          </section>

          {/* 개인별 개선 전략 */}
          <section className="practice-advice-card">
            <Lightbulb size={35} />

            <div>
              <span>PERSONALIZED FEEDBACK</span>

              <h2>다음 수강신청을 위한 개선 전략</h2>

              {mostCommonFailure && (
                <p>
                  가장 많이 발생한 실패 원인:
                  {" "}
                  <strong>
                    {mostCommonFailure}
                  </strong>
                </p>
              )}

              <p>{getImprovementAdvice()}</p>
            </div>
          </section>

          {/* 개별 연습 기록 */}
          <section className="history-record-section">
            <div className="section-heading">
              <div className="section-icon">
                <History size={24} />
              </div>

              <div>
                <h3>상세 연습 기록</h3>
                <p>
                  총 {totalPractices}개 기록
                </p>
              </div>
            </div>

            <div className="history-record-list">
              {filteredHistory.map((record) => {
                const expanded =
                  expandedId === record.id;

                const errors =
                  record.results.filter(
                    (result) =>
                      result.reason.includes(
                        "인증번호"
                      )
                  ).length;

                return (
                  <article
                    className="history-record-card"
                    key={record.id}
                  >
                    <div className="history-record-top">
                      <div>
                        <span className="course-badge">
                          PLAN {record.plan}
                        </span>

                        <h3>
                          수강신청 리허설
                        </h3>

                        <p>
                          {formatDate(record.date)}
                        </p>
                      </div>

                      <div className="history-record-rate">
                        <strong>
                          {record.successRate}%
                        </strong>

                        <span>목표 과목 성공률</span>
                      </div>
                    </div>

                    <div className="history-record-metrics">
                      <div>
                        <span>목표 과목</span>

                        <strong>
                          {record.totalCourses}개
                        </strong>
                      </div>

                      <div>
                        <span>신청 성공</span>

                        <strong>
                          {record.successCount}개
                        </strong>
                      </div>

                      <div>
                        <span>미신청</span>

                        <strong>
                          {record.failureCount}개
                        </strong>
                      </div>

                      <div>
                        <span>최종 신청 학점</span>

                        <strong>
                          {record.totalCredits}학점
                        </strong>
                      </div>

                      <div>
                        <span>소요 시간</span>

                        <strong>
                          {formatDuration(
                            record.duration
                          )}
                        </strong>
                      </div>

                      <div>
                        <span>번호 인증 오류</span>

                        <strong>
                          {errors}회
                        </strong>
                      </div>
                    </div>

                    <div className="history-record-buttons">
                      <button
                        onClick={() =>
                          setExpandedId(
                            expanded
                              ? null
                              : record.id
                          )
                        }
                      >
                        {expanded ? (
                          <>
                            상세 기록 접기
                            <ChevronUp size={17} />
                          </>
                        ) : (
                          <>
                            상세 기록 보기
                            <ChevronDown size={17} />
                          </>
                        )}
                      </button>

                      <button
                        className="remove-course-button"
                        onClick={() =>
                          handleDelete(record.id)
                        }
                      >
                        <Trash2 size={17} />
                        삭제
                      </button>
                    </div>

                    {expanded && (
                      <div className="history-detail-list">
                        {record.results.map(
                          (result, index) => (
                            <div
                              className={
                                result.success
                                  ? "registration-log-item success"
                                  : "registration-log-item failure"
                              }
                              key={
                                `${result.courseId}-${index}`
                              }
                            >
                              {result.success ? (
                                <CheckCircle2
                                  size={21}
                                />
                              ) : (
                                <XCircle
                                  size={21}
                                />
                              )}

                              <div>
                                <strong>
                                  {result.courseName}
                                </strong>

                                <p>
                                  {result.reason}
                                </p>
                              </div>

                              <span>
                                {result.elapsedTime}초
                              </span>
                            </div>
                          )
                        )}

                        {record.results.length === 0 && (
                          <p>
                            상세 신청 기록이
                            없습니다.
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

        </>
      )}

      {/* 다시 연습하기 */}
      <section className="timetable-next-step">
        <div>
          <h3>다시 한번 도전해 보세요!</h3>

          <p>
            이전 연습의 실패 원인을
            개선하여 자신에게 맞는
            수강신청 전략을 완성하세요.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() =>
            onNavigate("rehearsal")
          }
        >
          <RotateCcw size={18} />
          다시 연습하기
          <ArrowUpRight size={17} />
        </button>
      </section>

      {/* 이용 안내 */}
      <section className="dashboard-notice">
        <AlertTriangle size={21} />

        <div>
          <strong>연습 기록 이용 안내</strong>

          <p>
            모든 기록은 실제 학교 수강신청
            결과가 아닌 모의 연습 결과입니다.
            연습 기록은 브라우저에 저장되며
            다른 기기와 자동 동기화되지
            않습니다.
          </p>
        </div>
      </section>
    </div>
  );
}

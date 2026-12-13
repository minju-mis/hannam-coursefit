
import {
  GraduationCap,
  LayoutDashboard,
  Search,
  CalendarDays,
  BookOpen,
  Sparkles,
  Timer,
  History,
} from "lucide-react";

import type { Page } from "../types";

interface HeaderProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const menus = [
  {
    id: "dashboard" as const,
    label: "홈",
    icon: LayoutDashboard,
  },
  {
    id: "courses" as const,
    label: "강의 검색",
    icon: Search,
  },
  {
    id: "timetable" as const,
    label: "나의 시간표",
    icon: CalendarDays,
  },
  {
    id: "credits" as const,
    label: "학점 관리",
    icon: BookOpen,
  },
  {
    id: "recommendations" as const,
    label: "맞춤 강의 추천",
    icon: Sparkles,
  },
  {
    id: "rehearsal" as const,
    label: "수강신청 리허설",
    icon: Timer,
  },
  {
    id: "history" as const,
    label: "연습 기록",
    icon: History,
  },
];

export default function Header({
  currentPage,
  onNavigate,
}: HeaderProps) {
  return (
    <header className="app-header">
      <div className="header-inner">
        <button
          className="brand"
          onClick={() => onNavigate("dashboard")}
        >
          <div className="brand-icon">
            <GraduationCap size={28} />
          </div>

          <div className="brand-text">
            <strong>HANNAM COURSE FIT</strong>
            <span>한남대학교 수강신청 리허설</span>
          </div>
        </button>

        <div className="header-department">
          <span className="department-dot" />
          경영정보학과
        </div>
      </div>

      <nav className="main-navigation">
        {menus.map((menu) => {
          const Icon = menu.icon;

          return (
            <button
              key={menu.id}
              className={
                currentPage === menu.id
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() => onNavigate(menu.id)}
              aria-current={
                currentPage === menu.id
                  ? "page"
                  : undefined
              }
            >
              <Icon size={18} />
              <span>{menu.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}

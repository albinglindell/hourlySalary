import { useMemo } from "react";
import dayjs, { Dayjs } from "dayjs";
import {
  formatDuration,
  formatMoney,
  getDayMinutes,
  getEarnings,
  getMonthMinutes,
  WorkMap,
} from "../utils/workEntry";
import "./Calendar.css";

type CalendarProps = {
  month: Dayjs;
  work: WorkMap;
  hourlyWage: number | undefined;
  onPrevMonthHandler: () => void;
  onNextMonthHandler: () => void;
  onSelectDateHandler: (date: Dayjs) => void;
  onEditWageHandler: () => void;
};

const WEEKDAY_LABELS = ["Mån", "Tis", "Ons", "Tor", "Fre", "Lör", "Sön"];
const WORKED_COLOR = "#22c55e";

const Calendar = ({
  month,
  work,
  hourlyWage,
  onPrevMonthHandler,
  onNextMonthHandler,
  onSelectDateHandler,
  onEditWageHandler,
}: CalendarProps) => {
  const days = useMemo(() => {
    const startOfMonth = month.startOf("month");
    const endOfMonth = month.endOf("month");
    const offset = (startOfMonth.day() + 6) % 7;
    const gridStart = startOfMonth.subtract(offset, "day");
    const totalCells = Math.ceil((offset + endOfMonth.date()) / 7) * 7;
    return Array.from({ length: totalCells }, (_, index) =>
      gridStart.add(index, "day")
    );
  }, [month]);

  const today = dayjs();
  const monthKey = month.format("YYYY-MM");

  const { monthMinutes, monthEarnings } = useMemo(() => {
    const minutes = getMonthMinutes(work, monthKey);
    const earnings =
      hourlyWage !== undefined ? getEarnings(minutes, hourlyWage) : null;
    return { monthMinutes: minutes, monthEarnings: earnings };
  }, [work, monthKey, hourlyWage]);

  return (
    <div className="calendar">
      <div className="calendar__header">
        <button
          type="button"
          className="calendar__nav"
          aria-label="Föregående månad"
          onClick={onPrevMonthHandler}
        >
          ‹
        </button>
        <h2 className="calendar__title">{month.format("MMMM YYYY")}</h2>
        <button
          type="button"
          className="calendar__nav"
          aria-label="Nästa månad"
          onClick={onNextMonthHandler}
        >
          ›
        </button>
      </div>

      <button
        type="button"
        className="calendar__goal"
        onClick={onEditWageHandler}
        aria-label={
          hourlyWage === undefined
            ? "Sätt timlön"
            : `Timlön: ${hourlyWage} kr per timme`
        }
      >
        {hourlyWage === undefined ? (
          <span className="calendar__goal-empty">+ Sätt timlön</span>
        ) : (
          <span className="calendar__goal-label">
            Timlön: {hourlyWage.toLocaleString("sv-SE")} kr/h
          </span>
        )}
      </button>

      <div className="calendar__weekdays">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="calendar__weekday">
            {label}
          </div>
        ))}
      </div>

      <div className="calendar__grid">
        {days.map((day) => {
          const key = day.format("YYYY-MM-DD");
          const entry = work[key];
          const dayMinutes = entry ? getDayMinutes(entry) : undefined;
          const hasWorked = dayMinutes !== undefined && dayMinutes > 0;
          const isCurrentMonth = day.month() === month.month();
          const isToday = day.isSame(today, "day");

          return (
            <button
              key={key}
              type="button"
              tabIndex={0}
              aria-label={`${day.format("D MMMM YYYY")}${
                dayMinutes !== undefined
                  ? `, arbetat ${formatDuration(dayMinutes)}`
                  : ""
              }`}
              className={[
                "calendar__cell",
                !isCurrentMonth && "calendar__cell--muted",
                isToday && "calendar__cell--today",
              ]
                .filter(Boolean)
                .join(" ")}
              style={
                hasWorked && isCurrentMonth
                  ? { backgroundColor: WORKED_COLOR }
                  : undefined
              }
              onClick={() => onSelectDateHandler(day)}
            >
              <span className="calendar__date-number">{day.date()}</span>
              {dayMinutes !== undefined && dayMinutes > 0 && (
                <span className="calendar__amount">
                  {formatDuration(dayMinutes)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="calendar__totals">
        <p
          className="calendar__total"
          aria-label={`Totalt arbetat ${formatDuration(monthMinutes)}`}
        >
          Arbetat: {formatDuration(monthMinutes)}
        </p>
        {monthEarnings !== null && monthMinutes > 0 && (
          <p
            className="calendar__record"
            aria-label={`Totalt intjänat ${formatMoney(monthEarnings)}`}
          >
            Intjänat: {formatMoney(monthEarnings)}
          </p>
        )}
      </div>
    </div>
  );
};

export default Calendar;

import { useEffect, useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { ConfigProvider, theme } from "antd";
import Calendar from "./components/Calendar";
import WorkModal from "./components/WorkModal";
import WageModal from "./components/WageModal";
import { migrateWorkMap, WorkMap } from "./utils/workEntry";
import "./App.css";

const WORK_STORAGE_KEY = "salary.work.v1";
const WAGE_STORAGE_KEY = "salary.hourlyWage.v1";

type WageMap = Record<string, number>;

const formatKey = (date: Dayjs) => date.format("YYYY-MM-DD");
const formatMonthKey = (date: Dayjs) => date.format("YYYY-MM");

const loadInitialWork = (): WorkMap => {
  if (typeof window === "undefined") return {};
  try {
    const stored = window.localStorage.getItem(WORK_STORAGE_KEY);
    if (stored) return migrateWorkMap(JSON.parse(stored));
  } catch {
    /* noop */
  }
  return {};
};

const loadInitialWages = (): WageMap => {
  if (typeof window === "undefined") return {};
  try {
    const stored = window.localStorage.getItem(WAGE_STORAGE_KEY);
    if (!stored) return {};
    const parsed = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object") return {};
    const result: WageMap = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value === "number" && value > 0) result[key] = value;
    }
    return result;
  } catch {
    return {};
  }
};

const App = () => {
  const [work, setWork] = useState<WorkMap>(() => loadInitialWork());
  const [wages, setWages] = useState<WageMap>(() => loadInitialWages());
  const [month, setMonth] = useState<Dayjs>(() => dayjs().startOf("month"));
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [editingWageMonth, setEditingWageMonth] = useState<Dayjs | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(WORK_STORAGE_KEY, JSON.stringify(work));
    } catch {
      /* noop */
    }
  }, [work]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WAGE_STORAGE_KEY, JSON.stringify(wages));
    } catch {
      /* noop */
    }
  }, [wages]);

  const onPrevMonthHandler = () => {
    setMonth((current) => current.subtract(1, "month"));
  };

  const onNextMonthHandler = () => {
    setMonth((current) => current.add(1, "month"));
  };

  const onSelectDateHandler = (date: Dayjs) => {
    setSelectedDate(() => date);
  };

  const onCloseModalHandler = () => {
    setSelectedDate(() => null);
  };

  const onSaveEntryHandler = (date: Dayjs, hours: number, minutes: number) => {
    const key = formatKey(date);
    setWork((current) => ({
      ...current,
      [key]: { hours, minutes },
    }));
  };

  const onRemoveEntryHandler = (date: Dayjs) => {
    const key = formatKey(date);
    setWork((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const onEditWageHandler = () => {
    setEditingWageMonth(() => month);
  };

  const onCloseWageModalHandler = () => {
    setEditingWageMonth(() => null);
  };

  const onSaveWageHandler = (wage: number) => {
    if (!editingWageMonth) return;
    const key = formatMonthKey(editingWageMonth);
    setWages((current) => ({ ...current, [key]: wage }));
    setEditingWageMonth(() => null);
  };

  const onRemoveWageHandler = () => {
    if (!editingWageMonth) return;
    const key = formatMonthKey(editingWageMonth);
    setWages((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
    setEditingWageMonth(() => null);
  };

  const selectedEntry = selectedDate ? work[formatKey(selectedDate)] : undefined;
  const currentWage = wages[formatMonthKey(month)];
  const editingWageKey = editingWageMonth ? formatMonthKey(editingWageMonth) : null;
  const editingInitialWage = editingWageKey ? wages[editingWageKey] : undefined;

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: "#16a34a",
          borderRadius: 10,
        },
      }}
    >
      <div className="app">
        <Calendar
          month={month}
          work={work}
          hourlyWage={currentWage}
          onPrevMonthHandler={onPrevMonthHandler}
          onNextMonthHandler={onNextMonthHandler}
          onSelectDateHandler={onSelectDateHandler}
          onEditWageHandler={onEditWageHandler}
        />

        <WorkModal
          date={selectedDate}
          entry={selectedEntry}
          hourlyWage={currentWage}
          onSaveEntryHandler={onSaveEntryHandler}
          onRemoveEntryHandler={onRemoveEntryHandler}
          onCloseHandler={onCloseModalHandler}
        />

        <WageModal
          monthLabel={
            editingWageMonth ? editingWageMonth.format("MMMM YYYY") : null
          }
          initialWage={editingInitialWage}
          onSaveHandler={onSaveWageHandler}
          onRemoveHandler={onRemoveWageHandler}
          onCloseHandler={onCloseWageModalHandler}
        />
      </div>
    </ConfigProvider>
  );
};

export default App;

import { useEffect, useState } from "react";
import { Modal, InputNumber, Button, Space } from "antd";
import { Dayjs } from "dayjs";
import {
  formatDuration,
  formatMoney,
  getDayMinutes,
  getEarnings,
  WorkEntry,
} from "../utils/workEntry";

type WorkModalProps = {
  date: Dayjs | null;
  entry: WorkEntry | undefined;
  hourlyWage: number | undefined;
  onSaveEntryHandler: (date: Dayjs, hours: number, minutes: number) => void;
  onRemoveEntryHandler: (date: Dayjs) => void;
  onCloseHandler: () => void;
};

const WorkModal = ({
  date,
  entry,
  hourlyWage,
  onSaveEntryHandler,
  onRemoveEntryHandler,
  onCloseHandler,
}: WorkModalProps) => {
  const [hours, setHours] = useState<number | null>(null);
  const [minutes, setMinutes] = useState<number | null>(null);

  useEffect(() => {
    if (date) {
      setHours(() => entry?.hours ?? null);
      setMinutes(() => entry?.minutes ?? null);
    }
  }, [date, entry]);

  const onSaveClickHandler = () => {
    if (!date) return;
    const h = hours ?? 0;
    const m = minutes ?? 0;
    if (h === 0 && m === 0) return;
    onSaveEntryHandler(date, h, m);
    onCloseHandler();
  };

  const onRemoveClickHandler = () => {
    if (!date) return;
    onRemoveEntryHandler(date);
    onCloseHandler();
  };

  const previewMinutes = (hours ?? 0) * 60 + (minutes ?? 0);
  const previewEarnings =
    hourlyWage !== undefined && previewMinutes > 0
      ? getEarnings(previewMinutes, hourlyWage)
      : null;

  const canSave = previewMinutes > 0;

  return (
    <Modal
      open={date !== null}
      title={date ? date.format("dddd, D MMMM") : ""}
      onCancel={onCloseHandler}
      footer={null}
      centered
      destroyOnClose
      width={360}
    >
      <Space direction="vertical" size="middle" style={{ width: "100%" }}>
        <Space.Compact style={{ width: "100%" }}>
          <InputNumber
            value={hours ?? undefined}
            onChange={(value) =>
              setHours(() => (typeof value === "number" ? value : null))
            }
            onPressEnter={onSaveClickHandler}
            min={0}
            max={23}
            size="large"
            placeholder="Tim"
            style={{ width: "50%" }}
            inputMode="numeric"
          />
          <InputNumber
            value={minutes ?? undefined}
            onChange={(value) =>
              setMinutes(() => (typeof value === "number" ? value : null))
            }
            onPressEnter={onSaveClickHandler}
            min={0}
            max={59}
            size="large"
            placeholder="Min"
            style={{ width: "50%" }}
            inputMode="numeric"
          />
        </Space.Compact>

        {canSave && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
              fontWeight: 600,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>Arbetstid</span>
              <span>{formatDuration(previewMinutes)}</span>
            </div>
            {previewEarnings !== null && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  color: "#16a34a",
                }}
              >
                <span>Intjänat</span>
                <span>{formatMoney(previewEarnings)}</span>
              </div>
            )}
          </div>
        )}

        <Button
          type="primary"
          size="large"
          onClick={onSaveClickHandler}
          disabled={!canSave}
          block
        >
          Spara
        </Button>

        {entry !== undefined && getDayMinutes(entry) > 0 && (
          <Button danger size="large" onClick={onRemoveClickHandler} block>
            Ta bort
          </Button>
        )}

        <Button block onClick={onCloseHandler}>
          Stäng
        </Button>
      </Space>
    </Modal>
  );
};

export default WorkModal;

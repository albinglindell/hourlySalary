import { useEffect, useState } from "react";
import { Modal, InputNumber, Button, Space } from "antd";

type WageModalProps = {
  monthLabel: string | null;
  initialWage: number | undefined;
  onSaveHandler: (wage: number) => void;
  onRemoveHandler: () => void;
  onCloseHandler: () => void;
};

const WageModal = ({
  monthLabel,
  initialWage,
  onSaveHandler,
  onRemoveHandler,
  onCloseHandler,
}: WageModalProps) => {
  const [wage, setWage] = useState<number | null>(null);

  useEffect(() => {
    if (monthLabel !== null) {
      setWage(() => initialWage ?? null);
    }
  }, [monthLabel, initialWage]);

  const onSaveClickHandler = () => {
    if (wage === null || Number.isNaN(wage)) return;
    onSaveHandler(wage);
  };

  return (
    <Modal
      open={monthLabel !== null}
      title={monthLabel ? `Timlön · ${monthLabel}` : ""}
      onCancel={onCloseHandler}
      footer={null}
      centered
      destroyOnClose
      width={360}
    >
      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        <InputNumber
          autoFocus
          value={wage ?? undefined}
          onChange={(value) =>
            setWage(() => (typeof value === "number" ? value : null))
          }
          onPressEnter={onSaveClickHandler}
          min={1}
          step={10}
          size="large"
          placeholder="Timlön (kr/h)"
          style={{ width: "100%" }}
          inputMode="decimal"
          addonAfter="kr/h"
        />

        <Space style={{ width: "100%", justifyContent: "space-between" }}>
          <Button
            danger
            onClick={onRemoveHandler}
            disabled={initialWage === undefined}
          >
            Ta bort
          </Button>
          <Space>
            <Button onClick={onCloseHandler}>Avbryt</Button>
            <Button
              type="primary"
              onClick={onSaveClickHandler}
              disabled={wage === null}
            >
              Spara
            </Button>
          </Space>
        </Space>
      </Space>
    </Modal>
  );
};

export default WageModal;

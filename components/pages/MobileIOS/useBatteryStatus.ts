import { useEffect, useState } from "react";

type BatteryManagerLike = EventTarget & {
  charging: boolean;
  level: number;
};

type NavigatorWithBattery = Navigator & {
  getBattery?: () => Promise<BatteryManagerLike>;
};

export type BatteryStatus = {
  charging: boolean | undefined;
  level: number | undefined;
  supported: boolean;
};

const EMPTY_STATUS: BatteryStatus = {
  charging: undefined,
  level: undefined,
  supported: false,
};

const normalizeLevel = (level: number): number | undefined => {
  if (!Number.isFinite(level)) return undefined;

  return Math.round(Math.min(1, Math.max(0, level)) * 100);
};

const useBatteryStatus = (): BatteryStatus => {
  const [status, setStatus] = useState<BatteryStatus>(EMPTY_STATUS);

  useEffect(() => {
    const batteryNavigator = navigator as NavigatorWithBattery;
    const getBattery = batteryNavigator.getBattery;

    if (typeof getBattery !== "function") {
      setStatus(EMPTY_STATUS);

      return undefined;
    }

    let battery: BatteryManagerLike | undefined;
    let disposed = false;

    const updateStatus = (): void => {
      if (!battery || disposed) return;

      setStatus({
        charging: battery.charging,
        level: normalizeLevel(battery.level),
        supported: true,
      });
    };

    setStatus({ charging: undefined, level: undefined, supported: true });

    void getBattery
      .call(batteryNavigator)
      .then((batteryManager) => {
        if (disposed) return;

        battery = batteryManager;
        updateStatus();
        battery.addEventListener("chargingchange", updateStatus);
        battery.addEventListener("levelchange", updateStatus);
      })
      .catch(() => {
        if (!disposed) {
          setStatus({ charging: undefined, level: undefined, supported: true });
        }
      });

    return () => {
      disposed = true;
      battery?.removeEventListener("chargingchange", updateStatus);
      battery?.removeEventListener("levelchange", updateStatus);
    };
  }, []);

  return status;
};

export default useBatteryStatus;

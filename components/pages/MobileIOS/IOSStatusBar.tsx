import styled from "styled-components";
import useBatteryStatus from "components/pages/MobileIOS/useBatteryStatus";

type IOSStatusBarProps = {
  dark: boolean;
  time: string;
};

const Bar = styled.header<{ $dark: boolean }>`
  align-items: center;
  color: ${({ $dark }) => ($dark ? "#000" : "#fff")};
  display: flex;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  font-weight: 650;
  height: max(44px, env(safe-area-inset-top));
  justify-content: space-between;
  left: 0;
  letter-spacing: -0.01em;
  padding: env(safe-area-inset-top) 21px 0;
  pointer-events: none;
  position: fixed;
  right: 0;
  text-shadow: ${({ $dark }) =>
    $dark ? "none" : "0 1px 3px rgb(0 0 0 / 45%)"};
  top: 0;
  z-index: 160;

  > time {
    min-width: 59px;
  }
`;

const Indicators = styled.span`
  align-items: center;
  display: flex;
  gap: 6px;
`;

const Signal = styled.svg`
  display: block;
  height: 12px;
  overflow: visible;
  width: 18px;
`;

const Wifi = styled.svg`
  display: block;
  height: 13px;
  overflow: visible;
  width: 17px;
`;

const BatteryCase = styled.span<{
  $charging: boolean;
  $known: boolean;
  $level: number;
}>`
  border: 1.25px solid currentcolor;
  border-radius: 3.5px;
  display: block;
  height: 13px;
  opacity: 92%;
  position: relative;
  width: 27px;

  &::after {
    background: currentcolor;
    border-radius: 0 1.5px 1.5px 0;
    content: "";
    height: 5px;
    opacity: 55%;
    position: absolute;
    right: -3px;
    top: 3px;
    width: 1.5px;
  }

  > i {
    background: ${({ $charging, $level }) => {
      if ($charging) return "#34c759";
      if ($level <= 20) return "#ff3b30";

      return "currentcolor";
    }};
    border-radius: 1.5px;
    bottom: 1.5px;
    display: block;
    left: 1.5px;
    opacity: ${({ $known }) => ($known ? 1 : 0.35)};
    position: absolute;
    top: 1.5px;
    width: ${({ $level }) => `${Math.max(10, $level) * 0.22}px`};
  }

  > strong {
    color: ${({ $charging }) => ($charging ? "#061506" : "#fff")};
    font-size: 8px;
    font-weight: 800;
    inset: 0;
    letter-spacing: -0.07em;
    line-height: 12px;
    mix-blend-mode: ${({ $charging }) => ($charging ? "normal" : "difference")};
    position: absolute;
    text-align: center;
    text-shadow: none;
    z-index: 1;
  }
`;

const IOSStatusBar = ({
  dark,
  time,
}: IOSStatusBarProps): React.ReactElement => {
  const battery = useBatteryStatus();
  const displayedLevel = battery.level ?? 100;
  const batteryLabel =
    battery.level === undefined
      ? "Battery level is unavailable in this browser"
      : `Battery ${battery.level} percent${
          battery.charging ? ", charging" : ""
        }`;

  return (
    <Bar $dark={dark} aria-label="iPhone status">
      <time>{time}</time>
      <Indicators>
        <Signal aria-hidden="true" viewBox="0 0 18 12">
          <rect fill="currentColor" height="4" rx="1" width="3" y="8" />
          <rect fill="currentColor" height="6" rx="1" width="3" x="5" y="6" />
          <rect fill="currentColor" height="9" rx="1" width="3" x="10" y="3" />
          <rect fill="currentColor" height="12" rx="1" width="3" x="15" />
        </Signal>
        <Wifi aria-hidden="true" viewBox="0 0 17 13">
          <path
            d="M1.25 4.15C5.25.7 11.75.7 15.75 4.15M4.2 7.35c2.43-2.07 6.17-2.07 8.6 0"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.85"
          />
          <circle cx="8.5" cy="10.85" fill="currentColor" r="1.25" />
        </Wifi>
        <BatteryCase
          $charging={battery.charging === true}
          $known={battery.level !== undefined}
          $level={displayedLevel}
          aria-label={batteryLabel}
          role="img"
        >
          <i />
          {battery.level !== undefined && <strong>{battery.level}</strong>}
        </BatteryCase>
      </Indicators>
    </Bar>
  );
};

export default IOSStatusBar;

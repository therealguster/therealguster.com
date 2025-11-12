import { memo, useState } from "react";
import Clock from "components/system/Taskbar/Clock";
import StyledTaskbar from "components/system/Taskbar/StyledTaskbar";
import TaskbarEntries from "components/system/Taskbar/TaskbarEntries";
import useTaskbarContextMenu from "components/system/Taskbar/useTaskbarContextMenu";
import { CLOCK_CANVAS_BASE_WIDTH, FOCUSABLE_ELEMENT } from "utils/constants";

const Taskbar: FC = () => {
  const [clockWidth, setClockWidth] = useState(CLOCK_CANVAS_BASE_WIDTH);
  return (
    <StyledTaskbar {...useTaskbarContextMenu()} {...FOCUSABLE_ELEMENT}>
      <TaskbarEntries clockWidth={clockWidth} />
      <Clock setClockWidth={setClockWidth} width={clockWidth} />
    </StyledTaskbar>
  );
};

export default memo(Taskbar);

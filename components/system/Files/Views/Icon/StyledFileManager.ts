import styled from "styled-components";
import { type StyledFileManagerProps } from "components/system/Files/Views";
import ScrollBars from "styles/common/ScrollBars";
import { TASKBAR_HEIGHT } from "utils/constants";

const StyledFileManager = styled.ol<StyledFileManagerProps>`
  ${({ $scrollable }) => ($scrollable ? ScrollBars() : undefined)};

  contain: strict;
  display: grid;
  gap: ${({ theme }) =>
    `${theme.sizes.fileManager.rowGap} ${theme.sizes.fileManager.columnGap}`};
  grid-auto-flow: row;
  grid-template-columns: ${({ theme }) =>
    `repeat(auto-fill, ${theme.sizes.fileManager.gridEntryWidth})`};
  grid-template-rows: ${({ theme }) =>
    `repeat(auto-fill, ${theme.sizes.fileManager.gridEntryHeight})`};
  height: 100%;
  overflow: ${({ $isEmptyFolder, $scrollable }) =>
    !$isEmptyFolder && $scrollable ? undefined : "hidden"};
  padding: ${({ theme }) => theme.sizes.fileManager.padding};
  place-content: flex-start;
  pointer-events: ${({ $selecting }) => ($selecting ? "auto" : undefined)};

  main > & {
    grid-auto-flow: column;
    height: calc(100% - ${TASKBAR_HEIGHT}px);
    overflow: visible;
    padding-bottom: 21px;
  }

  @media (width <= 600px), (pointer: coarse) and (width <= 900px) {
    main > & {
      align-content: start;
      gap: 10px;
      grid-auto-flow: row;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      grid-template-rows: none;
      height: calc(100% - 58px - env(safe-area-inset-bottom));
      overflow-y: auto;
      padding: max(16px, env(safe-area-inset-top)) 12px 28px;
      scrollbar-width: none;
      width: 100%;

      &::-webkit-scrollbar {
        display: none;
      }
    }
  }
`;

export default StyledFileManager;

import styled from "styled-components";

type StyledTaskbarEntriesProps = {
  $clockWidth: number;
};

const StyledTaskbarEntries = styled.ol<StyledTaskbarEntriesProps>`
  column-gap: 1px;
  display: flex;
  height: 100%;
  left: ${({ theme }) => theme.sizes.taskbar.button.width * 2}px;
  margin: 0 3px;
  overflow: hidden;
  position: absolute;
  right: ${({ $clockWidth, theme }) =>
    `calc(${$clockWidth}px + ${theme.sizes.clock.padding * 2}px)`};

  @media (width <= 600px), (pointer: coarse) and (width <= 900px) {
    gap: 2px;
    left: 116px;
    margin: 0;
    overflow-x: auto;
    right: 0;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

export default StyledTaskbarEntries;

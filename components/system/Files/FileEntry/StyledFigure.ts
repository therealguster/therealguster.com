import styled from "styled-components";

type StyledFigureProps = {
  $renaming: boolean;
};

const StyledFigure = styled.figure<StyledFigureProps>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  pointer-events: ${({ $renaming }) => ($renaming ? "all" : undefined)};

  figcaption {
    pointer-events: none;
    text-align: center;
    width: 100%;
  }
`;

export default StyledFigure;

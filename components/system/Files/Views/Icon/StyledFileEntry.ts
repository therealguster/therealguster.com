import styled from "styled-components";
import { type StyledFileEntryProps } from "components/system/Files/Views";

const StyledFileEntry = styled.li<StyledFileEntryProps>`
  display: ${({ $visible }) => ($visible ? "flex" : "none")};
  height: min-content;
  margin-bottom: ${({ $labelHeightOffset }) =>
    $labelHeightOffset ? `-${$labelHeightOffset}px` : undefined};
  outline-offset: -2px;
  padding: ${({ theme }) => theme.sizes.fileEntry.iconPadding};

  button {
    position: relative;

    figure {
      display: flex;
      flex-direction: column;
      margin-bottom: -2px;
      place-items: center;

      figcaption {
        color: ${({ theme }) => theme.colors.fileEntry.text};
        font-size: ${({ theme }) => theme.sizes.fileEntry.fontSize};
        line-height: 1.2;
        margin: 1px 0;
        overflow-wrap: anywhere;
        padding: 2px 0;
        text-shadow: ${({ $desktop, theme }) =>
          $desktop ? theme.colors.fileEntry.textShadow : undefined};

        @supports not (overflow-wrap: anywhere) {
          /* stylelint-disable declaration-property-value-keyword-no-deprecated */
          word-break: break-word;
        }
      }

      textarea {
        position: absolute;
        top: ${({ theme }) => theme.sizes.fileEntry.iconSize};
      }

      picture {
        height: ${({ theme }) => theme.sizes.fileEntry.iconSize};
        width: ${({ theme }) => theme.sizes.fileEntry.iconSize};

        &:not(:first-of-type) {
          position: absolute;

          img {
            position: absolute;
          }
        }
      }
    }
  }

  &:hover {
    background-color: ${({ theme }) => theme.colors.fileEntry.background};
    outline: ${({ $desktop, theme }) =>
      $desktop ? `1px solid ${theme.colors.fileEntry.border}` : undefined};
  }

  &.focus-within {
    background-color: ${({ theme }) =>
      theme.colors.fileEntry.backgroundFocused};
    outline: ${({ $desktop, theme }) =>
      $desktop
        ? `1px solid ${theme.colors.fileEntry.borderFocused}`
        : undefined};
    z-index: 1;

    &:hover {
      background-color: ${({ theme, $selecting }) =>
        $selecting
          ? theme.colors.fileEntry.backgroundFocused
          : theme.colors.fileEntry.backgroundFocusedHover};
      outline: ${({ $desktop, theme }) =>
        $desktop
          ? `1px solid ${theme.colors.fileEntry.borderFocusedHover}`
          : undefined};
    }
  }

  @media (width <= 600px), (pointer: coarse) and (width <= 900px) {
    /* Desktop icon coordinates can contain large row gaps. On phones every
       shortcut should participate in the compact touch grid instead. */
    grid-column: auto !important;
    grid-row: auto !important;
    background: rgb(10 14 18 / 52%);
    border: 1px solid rgb(255 255 255 / 14%);
    border-radius: 14px;
    min-width: 0;
    padding: 8px 4px;
    backdrop-filter: blur(10px);

    button {
      min-height: 88px;
      width: 100%;

      figure figcaption {
        color: #fff;
        font-size: 12px;
        font-weight: 600;
        line-height: 1.25;
        max-width: 100%;
        padding-inline: 2px;
        text-shadow: 0 1px 3px #000;
      }

      figure picture {
        height: 52px;
        width: 52px;
      }
    }

    &:hover,
    &.focus-within {
      background: rgb(25 40 52 / 72%);
      outline: none;
    }

    &:has(button[aria-label="Klangers"]),
    &:has(button[aria-label="LinkedIn"]) {
      grid-column: 3 !important;
    }
  }
`;

export default StyledFileEntry;

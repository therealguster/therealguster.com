import {
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import styled from "styled-components";

type ReorderableAppGridItem = {
  content: ReactNode;
  empty?: boolean;
  id: string;
};

type ReorderableAppGridProps = {
  ariaLabel: string;
  className?: string;
  items: ReorderableAppGridItem[];
  storageKey: string;
};

type PointerSession = {
  element?: HTMLDivElement;
  id?: string;
  longPressTimer?: number;
  pointerId?: number;
  startX: number;
  startY: number;
};

const LONG_PRESS_MS = 450;
const MOVE_TOLERANCE_PX = 10;
const GRID_EDIT_EVENT = "therealguster:home-grid-edit";
const HOME_PAGE_SWIPE_EVENT = "therealguster:home-page-swipe-start";

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 60px);
  justify-content: space-between;
  position: relative;
  row-gap: 22px;

  &:focus-visible {
    border-radius: 18px;
    box-shadow: 0 0 0 3px rgb(255 255 255 / 78%);
    outline: none;
  }

  @media (max-height: 700px) {
    row-gap: 14px;
  }
`;

const Slot = styled.div<{
  $dragging: boolean;
  $editing: boolean;
  $empty: boolean;
  $index: number;
}>`
  align-self: start;
  min-height: 80px;
  opacity: ${({ $empty }) => ($empty ? 0 : 1)};
  outline: none;
  position: relative;
  touch-action: none;
  transform-origin: 50% 36%;
  user-select: none;
  width: 60px;
  -webkit-touch-callout: none;

  ${({ $empty }) =>
    $empty &&
    `
      > * {
        pointer-events: none;
        visibility: hidden;
      }
    `}

  ${({ $editing, $empty, $index }) =>
    $editing &&
    !$empty &&
    `
      animation: ios-app-jiggle 180ms ease-in-out infinite alternate;
      animation-delay: -${($index % 4) * 37}ms;
    `}

  ${({ $dragging }) =>
    $dragging &&
    `
      animation: none;
      filter: drop-shadow(0 8px 13px rgb(0 0 0 / 28%));
      transform: scale(1.1);
      z-index: 3;
    `}

  &:focus-visible {
    border-radius: 14px;
    box-shadow: 0 0 0 3px rgb(10 132 255 / 92%);
  }

  @keyframes ios-app-jiggle {
    from {
      transform: rotate(-1.2deg);
    }

    to {
      transform: rotate(1.2deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transition: none;
  }
`;

const SlotContent = styled.div`
  min-height: 100%;
  width: 100%;

  img {
    pointer-events: none;
    user-select: none;
    -webkit-user-drag: none;
  }
`;

const DoneButton = styled.button`
  backdrop-filter: blur(24px) saturate(160%);
  background: rgb(242 242 247 / 88%);
  border: 0.5px solid rgb(0 0 0 / 12%);
  border-radius: 999px;
  box-shadow: 0 3px 14px rgb(0 0 0 / 20%);
  color: #007aff;
  font-family:
    -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif;
  font-size: 15px;
  font-weight: 650;
  padding: 8px 16px;
  position: fixed;
  right: 18px;
  top: calc(max(12px, env(safe-area-inset-top)) + 35px);
  z-index: 160;

  &:active {
    background: rgb(224 224 229 / 92%);
  }

  &:focus-visible {
    outline: 3px solid rgb(10 132 255 / 55%);
    outline-offset: 2px;
  }
`;

const VisuallyHidden = styled.span`
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  height: 1px;
  overflow: hidden;
  position: absolute;
  white-space: nowrap;
  width: 1px;
`;

const getValidatedOrder = (
  candidate: unknown,
  availableIds: string[]
): string[] => {
  const available = new Set(availableIds);
  const seen = new Set<string>();
  const valid: string[] = [];

  if (Array.isArray(candidate)) {
    candidate.forEach((value) => {
      if (
        typeof value === "string" &&
        available.has(value) &&
        !seen.has(value)
      ) {
        seen.add(value);
        valid.push(value);
      }
    });
  }

  availableIds.forEach((id) => {
    if (!seen.has(id)) valid.push(id);
  });

  return valid;
};

const pinEmptySlots = (
  candidate: string[],
  items: ReorderableAppGridItem[]
): string[] => {
  const emptySlots = new Map<number, string>();
  const emptyIds = new Set<string>();

  items.forEach(({ empty, id }, index) => {
    if (!empty) return;
    emptySlots.set(index, id);
    emptyIds.add(id);
  });

  const movableIds = candidate.filter((id) => !emptyIds.has(id));
  let movableIndex = 0;

  return items.map((_, index) => {
    const pinnedId = emptySlots.get(index);
    if (pinnedId) return pinnedId;

    const nextId = movableIds[movableIndex];
    movableIndex += 1;

    return nextId;
  });
};

const moveItem = (order: string[], from: number, to: number): string[] => {
  if (from === to || from < 0 || to < 0 || to >= order.length) return order;

  const next = [...order];
  const [moved] = next.splice(from, 1);

  next.splice(to, 0, moved);

  return next;
};

const readableName = (id: string): string =>
  id.replace(/[-_]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

const ReorderableAppGrid = ({
  ariaLabel,
  className,
  items,
  storageKey,
}: ReorderableAppGridProps): React.ReactElement => {
  const instructionsId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const pointer = useRef<PointerSession>({ startX: 0, startY: 0 });
  const editingRef = useRef(false);
  const draggingIdRef = useRef<string | undefined>(undefined);
  const suppressClickUntil = useRef(0);
  const [editing, setEditing] = useState(false);
  const [draggingId, setDraggingId] = useState<string>();
  const [announcement, setAnnouncement] = useState("");
  const availableIds = useMemo(() => {
    const seen = new Set<string>();

    return items.flatMap(({ id }) => {
      if (seen.has(id)) return [];
      seen.add(id);
      return id;
    });
  }, [items]);
  const idsSignature = JSON.stringify(availableIds);
  const itemById = useMemo(
    () => new Map(items.map((item) => [item.id, item])),
    [items]
  );
  const [loadedStorageKey, setLoadedStorageKey] = useState(storageKey);
  const [order, setOrder] = useState<string[]>(() => {
    let saved: unknown;

    if (typeof window === "undefined") {
      return pinEmptySlots(availableIds, items);
    }

    try {
      saved = JSON.parse(window.localStorage.getItem(storageKey) || "null");
    } catch {
      saved = undefined;
    }

    return pinEmptySlots(getValidatedOrder(saved, availableIds), items);
  });

  const clearLongPress = (): void => {
    if (pointer.current.longPressTimer !== undefined) {
      window.clearTimeout(pointer.current.longPressTimer);
      pointer.current.longPressTimer = undefined;
    }
  };

  const finishDrag = (): void => {
    clearLongPress();

    const { element, pointerId } = pointer.current;

    if (
      element &&
      pointerId !== undefined &&
      element.hasPointerCapture(pointerId)
    ) {
      element.releasePointerCapture(pointerId);
    }

    draggingIdRef.current = undefined;
    setDraggingId(undefined);
    pointer.current = { startX: 0, startY: 0 };
  };

  const leaveEditMode = (): void => {
    finishDrag();
    editingRef.current = false;
    setEditing(false);
    setAnnouncement("App arrangement saved.");
    window.requestAnimationFrame(() => rootRef.current?.focus());
  };

  const enterKeyboardEditMode = (): void => {
    window.dispatchEvent(
      new CustomEvent<string>(GRID_EDIT_EVENT, { detail: storageKey })
    );
    editingRef.current = true;
    setEditing(true);
    setAnnouncement("Editing Home Screen. Use arrow keys to move apps.");
    window.requestAnimationFrame(() => {
      rootRef.current
        ?.querySelector<HTMLElement>('[data-empty="false"]')
        ?.focus({ preventScroll: true });
    });
  };

  useEffect(() => {
    let saved: unknown;

    try {
      saved = JSON.parse(window.localStorage.getItem(storageKey) || "null");
    } catch {
      saved = undefined;
    }

    setOrder(pinEmptySlots(getValidatedOrder(saved, availableIds), items));
    setLoadedStorageKey(storageKey);
    finishDrag();
    editingRef.current = false;
    setEditing(false);
    // idsSignature intentionally retriggers validation when apps are added/removed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsSignature, storageKey]);

  useEffect(() => {
    if (loadedStorageKey !== storageKey) return;

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(order));
    } catch {
      // A private browsing quota error should not disable in-memory reordering.
    }
  }, [loadedStorageKey, order, storageKey]);

  useEffect(
    () => () => {
      clearLongPress();
    },
    []
  );

  useEffect(() => {
    const cancelPendingLongPress = (): void => clearLongPress();

    window.addEventListener(HOME_PAGE_SWIPE_EVENT, cancelPendingLongPress);

    return () =>
      window.removeEventListener(HOME_PAGE_SWIPE_EVENT, cancelPendingLongPress);
  }, []);

  useEffect(() => {
    const closeOtherGrid = (event: Event): void => {
      if ((event as CustomEvent<string>).detail === storageKey) return;
      if (!editingRef.current) return;

      finishDrag();
      editingRef.current = false;
      setEditing(false);
    };

    window.addEventListener(GRID_EDIT_EVENT, closeOtherGrid);

    return () => window.removeEventListener(GRID_EDIT_EVENT, closeOtherGrid);
  }, [storageKey]);

  const reorder = (draggedId: string, targetId: string): void => {
    setOrder((current) => {
      const from = current.indexOf(draggedId);
      const to = current.indexOf(targetId);
      const next = pinEmptySlots(moveItem(current, from, to), items);

      if (next !== current) {
        setAnnouncement(
          `${readableName(draggedId)} moved to position ${
            next.indexOf(draggedId) + 1
          }.`
        );
      }

      return next;
    });
  };

  const handlePointerDown = (
    event: ReactPointerEvent<HTMLDivElement>,
    item: ReorderableAppGridItem
  ): void => {
    if (!event.isPrimary || item.empty) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    clearLongPress();
    pointer.current = {
      element: event.currentTarget,
      id: item.id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    };

    if (editingRef.current) {
      event.stopPropagation();
      draggingIdRef.current = item.id;
      setDraggingId(item.id);
      suppressClickUntil.current = performance.now() + 700;
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Older embedded WebViews can reject capture while entering edit mode.
      }
      return;
    }

    const element = event.currentTarget;
    const pointerId = event.pointerId;

    pointer.current.longPressTimer = window.setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent<string>(GRID_EDIT_EVENT, { detail: storageKey })
      );
      editingRef.current = true;
      draggingIdRef.current = item.id;
      suppressClickUntil.current = performance.now() + 900;
      setEditing(true);
      setDraggingId(item.id);
      setAnnouncement(
        `Editing Home Screen. ${readableName(item.id)} selected.`
      );
      element.focus({ preventScroll: true });

      try {
        element.setPointerCapture(pointerId);
      } catch {
        // The pointer may have ended just as the long press completed.
      }

      navigator.vibrate?.(12);
    }, LONG_PRESS_MS);
  };

  const handlePointerMove = (
    event: ReactPointerEvent<HTMLDivElement>
  ): void => {
    const session = pointer.current;

    if (session.pointerId !== event.pointerId) return;

    if (!draggingIdRef.current) {
      const distance = Math.hypot(
        event.clientX - session.startX,
        event.clientY - session.startY
      );

      if (distance > MOVE_TOLERANCE_PX) clearLongPress();
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    const hit = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-reorder-slot-id]");

    if (!hit || !rootRef.current?.contains(hit)) return;

    const targetId = hit.dataset.reorderSlotId;

    if (targetId && targetId !== draggingIdRef.current) {
      reorder(draggingIdRef.current, targetId);
    }
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (pointer.current.pointerId !== event.pointerId) return;

    if (draggingIdRef.current) {
      suppressClickUntil.current = performance.now() + 500;
    }

    finishDrag();
  };

  const handleKeyboard = (
    event: React.KeyboardEvent<HTMLDivElement>,
    id: string
  ): void => {
    if (!editing) return;

    if (event.key === "Escape") {
      event.preventDefault();
      leaveEditMode();
      return;
    }

    const index = order.indexOf(id);
    const column = index % 4;
    let target = index;

    switch (event.key) {
      case "ArrowLeft":
        if (column > 0) target -= 1;
        break;
      case "ArrowRight":
        if (column < 3 && index + 1 < order.length) target += 1;
        break;
      case "ArrowUp":
        target -= 4;
        break;
      case "ArrowDown":
        target += 4;
        break;
      default:
        return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (target >= 0 && target < order.length && target !== index) {
      setOrder((current) => {
        const next = pinEmptySlots(moveItem(current, index, target), items);
        const nextIndex = next.indexOf(id);

        setAnnouncement(
          nextIndex === index
            ? "That wallpaper space is reserved."
            : `${readableName(id)} moved to position ${nextIndex + 1}.`
        );

        return nextIndex === index ? current : next;
      });
    }
  };

  const handleGridKeyboard = (
    event: React.KeyboardEvent<HTMLDivElement>
  ): void => {
    if (event.target !== event.currentTarget || editing) return;
    if (event.key !== "Enter" && event.key !== " ") return;

    event.preventDefault();
    enterKeyboardEditMode();
  };

  return (
    <>
      <VisuallyHidden id={instructionsId}>
        Touch and hold an app to edit the Home Screen. Keyboard users can focus
        the app grid and press Enter. While editing, drag apps to reorder them,
        or focus an app and use the arrow keys. Choose Done or press Escape when
        finished.
      </VisuallyHidden>
      <Grid
        ref={rootRef}
        aria-describedby={instructionsId}
        aria-label={`${ariaLabel}. Press Enter to edit Home Screen.`}
        className={className}
        data-editing={editing ? "true" : "false"}
        data-reorder-grid={storageKey}
        data-reorder-storage-key={storageKey}
        onKeyDown={handleGridKeyboard}
        role="list"
        tabIndex={editing ? -1 : 0}
      >
        {order.map((id, index) => {
          const item = itemById.get(id);

          if (!item) return null;

          const accessibleName = `${readableName(id)}, position ${
            index + 1
          } of ${order.length}${editing ? ". Use arrow keys to move" : ""}`;

          return (
            <Slot
              key={id}
              $dragging={draggingId === id}
              $editing={editing}
              $empty={Boolean(item.empty)}
              $index={index}
              aria-hidden={item.empty || undefined}
              aria-label={item.empty ? undefined : accessibleName}
              data-dragging={draggingId === id ? "true" : "false"}
              data-empty={item.empty ? "true" : "false"}
              data-reorder-slot-id={id}
              data-reorder-slot-index={index}
              onClickCapture={(event) => {
                if (
                  editingRef.current ||
                  performance.now() < suppressClickUntil.current
                ) {
                  event.preventDefault();
                  event.stopPropagation();
                }
              }}
              onContextMenu={(event) => {
                if (editingRef.current || pointer.current.id === id) {
                  event.preventDefault();
                }
              }}
              onDragStart={(event) => event.preventDefault()}
              onKeyDown={(event) => handleKeyboard(event, id)}
              onLostPointerCapture={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onPointerDown={(event) => handlePointerDown(event, item)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              role={item.empty ? "presentation" : "listitem"}
              tabIndex={editing && !item.empty ? 0 : -1}
            >
              <SlotContent inert={editing ? true : undefined}>
                {item.content}
              </SlotContent>
            </Slot>
          );
        })}
      </Grid>
      {editing &&
        typeof document !== "undefined" &&
        createPortal(
          <DoneButton onClick={leaveEditMode} type="button">
            Done
          </DoneButton>,
          document.body
        )}
      <VisuallyHidden aria-live="polite" role="status">
        {announcement}
      </VisuallyHidden>
    </>
  );
};

export type { ReorderableAppGridItem, ReorderableAppGridProps };
export default ReorderableAppGrid;

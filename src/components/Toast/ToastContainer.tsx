import React, { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { ToastContainerProps, ToastPosition } from "./types";
import { toastStore } from "./toastStore";
import { ToastItem } from "./ToastItem";

const positionClasses: Record<ToastPosition, string> = {
  "top-right":
    "tw-fixed tw-top-4 tw-right-4 tw-z-[9999] tw-flex tw-flex-col tw-gap-2.5 tw-pointer-events-none tw-w-full tw-max-w-sm fixed top-4 right-4 z-[9999] flex flex-col gap-2.5 pointer-events-none w-full max-w-sm",
  "top-left":
    "tw-fixed tw-top-4 tw-left-4 tw-z-[9999] tw-flex tw-flex-col tw-gap-2.5 tw-pointer-events-none tw-w-full tw-max-w-sm fixed top-4 left-4 z-[9999] flex flex-col gap-2.5 pointer-events-none w-full max-w-sm",
  "top-center":
    "tw-fixed tw-top-4 tw-left-1/2 tw--translate-x-1/2 tw-z-[9999] tw-flex tw-flex-col tw-gap-2.5 tw-pointer-events-none tw-w-full tw-max-w-sm fixed top-4 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2.5 pointer-events-none w-full max-w-sm",
  "bottom-right":
    "tw-fixed tw-bottom-4 tw-right-4 tw-z-[9999] tw-flex tw-flex-col-reverse tw-gap-2.5 tw-pointer-events-none tw-w-full tw-max-w-sm fixed bottom-4 right-4 z-[9999] flex flex-col-reverse gap-2.5 pointer-events-none w-full max-w-sm",
  "bottom-left":
    "tw-fixed tw-bottom-4 tw-left-4 tw-z-[9999] tw-flex tw-flex-col-reverse tw-gap-2.5 tw-pointer-events-none tw-w-full tw-max-w-sm fixed bottom-4 left-4 z-[9999] flex flex-col-reverse gap-2.5 pointer-events-none w-full max-w-sm",
  "bottom-center":
    "tw-fixed tw-bottom-4 tw-left-1/2 tw--translate-x-1/2 tw-z-[9999] tw-flex tw-flex-col-reverse tw-gap-2.5 tw-pointer-events-none tw-w-full tw-max-w-sm fixed bottom-4 left-1/2 -translate-x-1/2 z-[9999] flex flex-col-reverse gap-2.5 pointer-events-none w-full max-w-sm",
};

export const ToastContainer: React.FC<ToastContainerProps> = ({
  position = "top-right",
  autoClose = 5000,
  hideProgressBar = false,
  newestOnTop = false,
  closeOnClick = true,
  pauseOnHover = true,
  theme = "colored",
  limit,
  className = "",
  "data-test-id": dataTestId,
  dataTestId: dataTestIdProp,
}) => {
  // Update store defaults with container preferences
  useEffect(() => {
    toastStore.setDefaultOptions({
      position,
      autoClose,
      hideProgressBar,
      closeOnClick,
      pauseOnHover,
      theme,
    });
  }, [position, autoClose, hideProgressBar, closeOnClick, pauseOnHover, theme]);

  const toasts = useSyncExternalStore(
    (callback) => toastStore.subscribe(callback),
    () => toastStore.getToasts(),
    () => [],
  );

  if (typeof document === "undefined") {
    return null;
  }

  // Filter toasts matching this container position (or default)
  let matchingToasts = toasts.filter(
    (t) => (t.options.position ?? position) === position,
  );

  if (newestOnTop) {
    matchingToasts = [...matchingToasts].reverse();
  }

  if (typeof limit === "number" && limit > 0) {
    matchingToasts = matchingToasts.slice(0, limit);
  }

  if (matchingToasts.length === 0) {
    return null;
  }

  const containerPositionClass =
    positionClasses[position] ?? positionClasses["top-right"];
  const testId = dataTestId || dataTestIdProp || "toast-container";

  return createPortal(
    <div
      data-test-id={testId}
      className={`ops-toast-container ${containerPositionClass} ${className}`}
      aria-live="polite"
    >
      {matchingToasts.map((toastItem) => (
        <ToastItem
          key={toastItem.id}
          toast={toastItem}
          hideProgressBar={hideProgressBar}
          closeOnClick={closeOnClick}
          pauseOnHover={pauseOnHover}
        />
      ))}
    </div>,
    document.body,
  );
};

export default ToastContainer;


import React from "react";

export type ViewportMode = "desktop" | "tablet" | "mobile";

interface DeviceFrameProps {
  viewport: ViewportMode;
  children: React.ReactNode;
}

export const DeviceFrame: React.FC<DeviceFrameProps> = ({
  viewport,
  children,
}) => {
  if (viewport === "mobile") {
    return (
      <div className="device-wrapper device-wrapper--mobile">
        <div className="device-phone-chassis">
          {/* Side Hardware Buttons */}
          <div className="phone-hw-btn phone-hw-silent" aria-hidden="true" />
          <div className="phone-hw-btn phone-hw-vol-up" aria-hidden="true" />
          <div className="phone-hw-btn phone-hw-vol-down" aria-hidden="true" />
          <div className="phone-hw-btn phone-hw-power" aria-hidden="true" />

          {/* Screen */}
          <div className="device-phone-screen">
            {/* iOS Status Bar */}
            <div className="phone-status-bar" aria-hidden="true">
              <span className="phone-status-time">9:41</span>

              {/* Dynamic Island */}
              <div className="phone-dynamic-island">
                <span className="dynamic-island-lens" />
                <span className="dynamic-island-sensor" />
              </div>

              {/* Right status icons */}
              <div className="phone-status-icons">
                <svg width="15" height="11" viewBox="0 0 17 11" fill="currentColor">
                  <rect x="0" y="8" width="3" height="3" rx="0.5" />
                  <rect x="4.5" y="5.5" width="3" height="5.5" rx="0.5" />
                  <rect x="9" y="3" width="3" height="8" rx="0.5" />
                  <rect x="13.5" y="0" width="3" height="11" rx="0.5" />
                </svg>
                <svg width="14" height="11" viewBox="0 0 16 12" fill="currentColor">
                  <path d="M8 9.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-4.24-3.54a6 6 0 0 1 8.48 0 .75.75 0 1 0 1.06-1.06 7.5 7.5 0 0 0-10.6 0 .75.75 0 0 0 1.06 1.06zm-2.83-2.83a10 10 0 0 1 14.14 0 .75.75 0 1 0 1.06-1.06 11.5 11.5 0 0 0-16.26 0 .75.75 0 1 0 1.06 1.06z" />
                </svg>
                <div className="phone-battery-pill">
                  <div className="phone-battery-juice" />
                </div>
              </div>
            </div>

            {/* Scrollable Canvas for the Card */}
            <div className="device-screen-canvas device-screen-canvas--phone">
              {children}
            </div>

            {/* iOS Home Indicator Bar */}
            <div className="phone-home-indicator-wrap" aria-hidden="true">
              <div className="phone-home-indicator" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (viewport === "tablet") {
    return (
      <div className="device-wrapper device-wrapper--tablet">
        <div className="device-tablet-chassis">
          {/* Top Bezel Center Camera */}
          <div className="tablet-bezel-camera" aria-hidden="true">
            <span className="tablet-camera-dot" />
          </div>

          {/* Screen */}
          <div className="device-tablet-screen">
            {/* iPadOS Status Bar */}
            <div className="tablet-status-bar" aria-hidden="true">
              <div className="tablet-status-left">
                <span className="tablet-status-time">9:41 AM</span>
                <span className="tablet-status-date">Tue Nov 9</span>
              </div>
              <div className="tablet-status-right">
                <span className="tablet-battery-label">100%</span>
                <div className="phone-battery-pill">
                  <div className="phone-battery-juice" style={{ width: "100%" }} />
                </div>
                <svg width="14" height="11" viewBox="0 0 16 12" fill="currentColor">
                  <path d="M8 9.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-4.24-3.54a6 6 0 0 1 8.48 0 .75.75 0 1 0 1.06-1.06 7.5 7.5 0 0 0-10.6 0 .75.75 0 0 0 1.06 1.06zm-2.83-2.83a10 10 0 0 1 14.14 0 .75.75 0 1 0 1.06-1.06 11.5 11.5 0 0 0-16.26 0 .75.75 0 1 0 1.06 1.06z" />
                </svg>
              </div>
            </div>

            {/* Scrollable Canvas for the Card */}
            <div className="device-screen-canvas device-screen-canvas--tablet">
              {children}
            </div>

            {/* iPad Home Indicator Bar */}
            <div className="tablet-home-indicator-wrap" aria-hidden="true">
              <div className="tablet-home-indicator" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Desktop components render directly on the dotted preview canvas.
  return <div className="device-wrapper">{children}</div>;
};


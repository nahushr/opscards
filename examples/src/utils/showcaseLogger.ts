export interface ConsoleLogItem {
  id: string;
  timestamp: string;
  level: "log" | "info" | "warn" | "error" | "debug";
  args: unknown[];
}

type ConsoleListener = (logs: ConsoleLogItem[]) => void;

class ShowcaseConsoleStore {
  private logs: ConsoleLogItem[] = [];
  private listeners = new Set<ConsoleListener>();

  addEntry(level: ConsoleLogItem["level"], args: unknown[]): void {
    const item: ConsoleLogItem = {
      id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toLocaleTimeString("en-US", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      level,
      args,
    };
    // keep up to 500 lines in chronological order
    this.logs = [...this.logs.slice(-499), item];
    this.notify();
  }

  getLogs(): ConsoleLogItem[] {
    return this.logs;
  }

  clear(): void {
    this.logs = [];
    this.notify();
  }

  subscribe(listener: ConsoleListener): () => void {
    this.listeners.add(listener);
    listener(this.logs);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      try {
        listener(this.logs);
      } catch {
        // A subscriber should not break logging for the other subscribers.
      }
    }
  }
}

export const showcaseConsole = new ShowcaseConsoleStore();

/** Adds an entry directly to the showcase console without writing to DevTools. */
export const logToShowcaseConsole = (payload: unknown, label?: string): void => {
  showcaseConsole.addEntry("log", label ? [label, payload] : [payload]);
};

/** Opens the custom console for the matching component showcase. */
export const openShowcaseConsole = (componentId: string): void => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("opscards:showcase-console-open", { detail: { componentId } }));
};

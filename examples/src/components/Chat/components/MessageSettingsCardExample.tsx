import {
  MessageSettingsCard,
  type MessageSettingsData,
} from "@simplishelf/opscards";

export const messageSettingsSample: MessageSettingsData = {
  channel: ["In-app", "Email", "SMS"],
  priority: "High",
  status: "Scheduled",
  scheduledAt: {
    dateTime: new Date("2026-11-20T09:30:00.000Z"),
    timezone: "America/New_York",
  },
  timezone: "America/New_York",
};

export default function MessageSettingsCardExample(): JSX.Element {
  return (
    <div style={{ width: "100%", maxWidth: 420 }}>
      <MessageSettingsCard
        title="Message settings"
        subtitle="Status, priority, channels, and send schedule."
        data={messageSettingsSample}
      />
    </div>
  );
}

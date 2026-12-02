import { ClientCard, toast } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleClients } from "../data";

export default function ClientCardExample(): JSX.Element {
  return (
    <ClientCard
      data={sampleClients}
      selectedClientId="northstar-retail"
      onClick={(client) => {
        logToShowcaseConsole(`[ClientCard] click: ${client.name} (${client.id})`);
        toast.info(`Selected client ${client.name}`);
      }}
      testId="client-card-example"
    />
  );
}

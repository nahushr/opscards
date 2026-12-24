import { ClientLandingPage, toast } from "@simplishelf/opscards";
import { sampleLandingClients } from "../data/clientlandingpage-data";

export default function ClientLandingPageExample(): JSX.Element {
  return (
    <ClientLandingPage
      clients={sampleLandingClients}
      defaultPageSize={12}
      pageSizeOptions={[9, 12, 24, 48, 100]}
      onClientClick={(client) => toast.info(`Opened client: ${client.name} (${client.clientCode ?? client.id})`)}
    />
  );
}

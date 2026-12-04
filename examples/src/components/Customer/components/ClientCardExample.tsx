import { ClientCard } from "@simplishelf/opscards";
import { clientCardProps } from "../data";

export default function ClientCardExample(): JSX.Element {
  return <ClientCard {...clientCardProps} />;
}

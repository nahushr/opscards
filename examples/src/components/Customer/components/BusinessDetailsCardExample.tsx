import { ClientCard } from "@simplishelf/opscards";
import { businessDetailsCardProps } from "../data";

export default function BusinessDetailsCardExample(): JSX.Element {
  return <ClientCard {...businessDetailsCardProps} />;
}

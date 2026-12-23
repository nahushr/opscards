import { ClientCard } from "@simplishelf/opscards";
import { horizontalClientCardProps, verticalClientCardProps } from "../data";

export default function ClientCardExample(): JSX.Element {
  return (
    <div className="client-card-example">
      <section className="client-card-example-section" aria-labelledby="client-card-vertical-heading">
        <h3 id="client-card-vertical-heading">Vertical layout</h3>
        <ClientCard {...verticalClientCardProps} className="client-card-example-grid" />
      </section>

      <section className="client-card-example-section" aria-labelledby="client-card-horizontal-heading">
        <h3 id="client-card-horizontal-heading">Horizontal layout</h3>
        <ClientCard {...horizontalClientCardProps} className="client-card-example-grid client-card-example-grid--horizontal" />
      </section>
    </div>
  );
}

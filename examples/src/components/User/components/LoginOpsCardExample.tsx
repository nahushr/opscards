import { LoginOpsCard, toast } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleLoginCard } from "../data";

export default function LoginOpsCardExample() {
  return (
    <LoginOpsCard
      logo={<img src={sampleLoginCard.logoSrc} alt="SimpliShelf" />}
      tagline={sampleLoginCard.tagline}
      title={sampleLoginCard.title}
      subtitle={sampleLoginCard.subtitle}
      defaultEmail={sampleLoginCard.email}
      onForgotPassword={() => {
        logToShowcaseConsole("[LoginOpsCard] onForgotPassword clicked");
        toast.info("Password reset requested");
      }}
      onSubmit={(event) => {
        event.preventDefault();
        logToShowcaseConsole("[LoginOpsCard] onSubmit triggered");
        toast.success("Signed in");
      }}
    />
  );
}

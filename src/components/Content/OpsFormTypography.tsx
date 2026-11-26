import type { TypographyProps } from "@mui/material/Typography";
import { OpsText } from "../Primitives/typography";

/** Shared OpsCards typography adapter for PolyForm's configured fields and controls. */
export function OpsFormTypography(props: TypographyProps): JSX.Element {
  return <OpsText {...props} kind="inherit" />;
}

export default OpsFormTypography;

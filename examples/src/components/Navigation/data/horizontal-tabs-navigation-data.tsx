import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import ExtensionOutlinedIcon from "@mui/icons-material/ExtensionOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import type { HorizontalTabsNavigationItem } from "@simplishelf/opscards";

export const horizontalTabsNavigationData: readonly HorizontalTabsNavigationItem[] = [
  { id: "integrations", label: "Integrations", icon: <ExtensionOutlinedIcon />, badge: "4/8" },
  { id: "profile", label: "Company profile", icon: <BusinessOutlinedIcon /> },
  { id: "locations", label: "Locations", icon: <LocationOnOutlinedIcon />, badge: 3 },
  { id: "features", label: "Features", icon: <TuneOutlinedIcon />, badge: "12/16" },
  { id: "support", label: "Support", icon: <SupportAgentOutlinedIcon />, badge: 2 },
];


import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import { StorefrontTemplateCard, toast, type GridActionDefinition, type StorefrontTemplateCardData } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleStorefrontTemplates } from "../data";

function storefrontTemplateActions(template: StorefrontTemplateCardData): GridActionDefinition[] {
  return [
    { key: "edit", label: `Edit ${template.title}`, icon: <EditOutlinedIcon />, onClick: () => { logToShowcaseConsole(`[StorefrontTemplateCard] edit: ${template.id}`); toast.info(`Edit ${template.title}`); } },
    { key: "delete", label: `Delete ${template.title}`, icon: <DeleteOutlineOutlinedIcon style={{ color: "#e11d48" }} />, color: "error", onClick: () => { logToShowcaseConsole(`[StorefrontTemplateCard] delete: ${template.id}`); toast.warning(`Delete ${template.title}`); } },
    { key: "open", label: `Open ${template.website}`, icon: <OpenInNewOutlinedIcon />, href: template.websiteUrl },
  ];
}

export default function StorefrontTemplateCardExample(): JSX.Element {
  return (
    <div style={{ display: "grid", width: "100%", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 380px))", gap: 14 }}>
      {sampleStorefrontTemplates.map((template) => (
        <StorefrontTemplateCard
          key={template.id}
          data={{
            ...template,
            icon: <StorefrontOutlinedIcon />,
            actions: storefrontTemplateActions(template),
          }}
          testId={`storefront-template-card-${template.id}`}
        />
      ))}
    </div>
  );
}

import type { ReactNode } from "react";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import AssignmentReturnOutlinedIcon from "@mui/icons-material/AssignmentReturnOutlined";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import AllInboxOutlinedIcon from "@mui/icons-material/AllInboxOutlined";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import CurrencyExchangeOutlinedIcon from "@mui/icons-material/CurrencyExchangeOutlined";
import DataObjectOutlinedIcon from "@mui/icons-material/DataObjectOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import PhotoLibraryOutlinedIcon from "@mui/icons-material/PhotoLibraryOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import PriceChangeOutlinedIcon from "@mui/icons-material/PriceChangeOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import ScaleOutlinedIcon from "@mui/icons-material/ScaleOutlined";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import SwapHorizOutlinedIcon from "@mui/icons-material/SwapHorizOutlined";
import StraightenOutlinedIcon from "@mui/icons-material/StraightenOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import AutoFixHighOutlinedIcon from "@mui/icons-material/AutoFixHighOutlined";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CodeOutlinedIcon from "@mui/icons-material/CodeOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CheckIcon from "@mui/icons-material/Check";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import ViewSidebarOutlinedIcon from "@mui/icons-material/ViewSidebarOutlined";
import DataUsageOutlinedIcon from "@mui/icons-material/DataUsageOutlined";
import SpeedOutlinedIcon from "@mui/icons-material/SpeedOutlined";

export type OpsIconValue = ReactNode | string;

/** Resolves semantic string icon keys used by schema cards/configs into MUI icons while passing custom ReactNodes through unchanged. */
export function resolveOpsIcon(icon?: OpsIconValue, fallback?: ReactNode): ReactNode {
  if (icon == null) return fallback;
  if (typeof icon !== "string") return icon;
  switch (icon) {
    case "inventory":
      return <Inventory2OutlinedIcon aria-hidden="true" />;
    case "sell":
      return <SellOutlinedIcon aria-hidden="true" />;
    case "notes":
      return <NotesOutlinedIcon aria-hidden="true" />;
    case "location":
      return <LocationOnOutlinedIcon aria-hidden="true" />;
    case "package":
    case "shipping":
      return <LocalShippingOutlinedIcon aria-hidden="true" />;
    case "packages":
      return <AllInboxOutlinedIcon aria-hidden="true" />;
    case "warehouse":
      return <WarehouseOutlinedIcon aria-hidden="true" />;
    case "order":
      return <AssignmentOutlinedIcon aria-hidden="true" />;
    case "bag":
      return <ShoppingBagOutlinedIcon aria-hidden="true" />;
    case "delivery":
      return <PlaceOutlinedIcon aria-hidden="true" />;
    case "items":
      return <ShoppingCartOutlinedIcon aria-hidden="true" />;
    case "financials":
      return <ReceiptLongOutlinedIcon aria-hidden="true" />;
    case "history":
    case "audit":
      return <HistoryOutlinedIcon aria-hidden="true" />;
    case "info":
      return <InfoOutlinedIcon aria-hidden="true" />;
    case "pricing":
      return <PriceChangeOutlinedIcon aria-hidden="true" />;
    case "currency":
      return <CurrencyExchangeOutlinedIcon aria-hidden="true" />;
    case "dimensions":
      return <StraightenOutlinedIcon aria-hidden="true" />;
    case "weight":
      return <ScaleOutlinedIcon aria-hidden="true" />;
    case "availability":
      return <EventAvailableOutlinedIcon aria-hidden="true" />;
    case "images":
      return <PhotoLibraryOutlinedIcon aria-hidden="true" />;
    case "warranty":
      return <VerifiedUserOutlinedIcon aria-hidden="true" />;
    case "returns":
      return <AssignmentReturnOutlinedIcon aria-hidden="true" />;
    case "description":
      return <DescriptionOutlinedIcon aria-hidden="true" />;
    case "email":
      return <EmailOutlinedIcon aria-hidden="true" />;
    case "phone":
      return <PhoneOutlinedIcon aria-hidden="true" />;
    case "editNote":
      return <EditNoteOutlinedIcon aria-hidden="true" />;
    case "person":
      return <PersonOutlineOutlinedIcon aria-hidden="true" />;
    case "attachments":
      return <AttachFileOutlinedIcon aria-hidden="true" />;
    case "payment":
    case "creditCard":
      return <CreditCardOutlinedIcon aria-hidden="true" />;
    case "wallet":
      return <AccountBalanceWalletOutlinedIcon aria-hidden="true" />;
    case "timeline":
      return <ScheduleOutlinedIcon aria-hidden="true" />;
    case "refund":
      return <SwapHorizOutlinedIcon aria-hidden="true" />;
    case "metadata":
      return <DataObjectOutlinedIcon aria-hidden="true" />;
    case "autoFix":
      return <AutoFixHighOutlinedIcon aria-hidden="true" />;
    case "checkCircle":
      return <CheckCircleRoundedIcon aria-hidden="true" />;
    case "code":
      return <CodeOutlinedIcon aria-hidden="true" />;
    case "delete":
      return <DeleteOutlineOutlinedIcon aria-hidden="true" />;
    case "language":
      return <LanguageOutlinedIcon aria-hidden="true" />;
    case "camera":
      return <PhotoCameraOutlinedIcon aria-hidden="true" />;
    case "save":
      return <SaveOutlinedIcon aria-hidden="true" />;
    case "tune":
      return <TuneOutlinedIcon aria-hidden="true" />;
    case "add":
      return <AddOutlinedIcon aria-hidden="true" />;
    case "edit":
      return <EditOutlinedIcon aria-hidden="true" />;
    case "search":
      return <SearchRoundedIcon aria-hidden="true" />;
    case "close":
      return <CloseRoundedIcon aria-hidden="true" />;
    case "check":
      return <CheckIcon aria-hidden="true" />;
    case "chat":
      return <ChatBubbleOutlineOutlinedIcon aria-hidden="true" />;
    case "refresh":
      return <RefreshOutlinedIcon aria-hidden="true" />;
    case "sidebar":
      return <ViewSidebarOutlinedIcon aria-hidden="true" />;
    case "dataUsage":
      return <DataUsageOutlinedIcon aria-hidden="true" />;
    case "speed":
      return <SpeedOutlinedIcon aria-hidden="true" />;
    default:
      return fallback ?? icon;
  }
}

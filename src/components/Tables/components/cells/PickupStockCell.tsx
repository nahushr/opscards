import React, { useMemo, useState } from "react";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { OpsModal } from "../../internal";
import type {
  SuperDataGridPickupStockOptions,
  SuperDataGridPickupStockValue,
} from "../../types";
import { asRecord } from "../../utils/predefinedCellData";
import GridChip from "../GridChip";
import styles from "../../styles/predefined-cells.module.css";

interface PickupStockCellProps {
  value: unknown;
  options?: SuperDataGridPickupStockOptions;
}

function formatQuantity(value: unknown): string {
  const quantity = Number(value);
  return Number.isFinite(quantity) ? quantity.toLocaleString() : "0";
}

const fill = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

function getPickupStock(value: unknown, locationNameTemplate: string): SuperDataGridPickupStockValue {
  const record = asRecord(value);
  const locations = Array.isArray(record?.locations)
    ? record.locations.flatMap((location, index) => {
        const item = asRecord(location);
        if (item == null) return [];
        const name = typeof item.name === "string" && item.name.trim()
          ? item.name.trim()
          : fill(locationNameTemplate, { index: index + 1 });
        const rawId = item.id;
        const id = typeof rawId === "string" || typeof rawId === "number"
          ? rawId
          : undefined;
        return [{
          id,
          name,
          quantity: Number.isFinite(Number(item.quantity)) ? Number(item.quantity) : 0,
          address: typeof item.address === "string" ? item.address.trim() : "",
          metadata: item.metadata,
        }];
      })
    : [];

  return {
    totalUnits: Number.isFinite(Number(record?.totalUnits))
      ? Number(record?.totalUnits)
      : locations.reduce((total, location) => total + location.quantity, 0),
    locations,
  };
}

/** One compact location-count chip opens the complete stock mapping. */
export default function PickupStockCell({
  value,
  options,
}: Readonly<PickupStockCellProps>) {
  const [open, setOpen] = useState(false);
  const labels = options?.labels;
  const stock = useMemo(
    () => labels ? getPickupStock(value, labels.locationNameTemplate) : { totalUnits: 0, locations: [] },
    [value, labels?.locationNameTemplate],
  );
  if (!labels) return null;
  const locationLabel = stock.locations.length === 1 ? labels.locationSingular : labels.locationPlural;
  const unitLabel = stock.totalUnits === 1 ? labels.unitSingular : labels.unitPlural;
  const countLabel = fill(labels.locationCountTemplate, {
    count: formatQuantity(stock.locations.length),
    label: locationLabel,
  });

  return (
    <>
      <GridChip
        aria-haspopup="dialog"
        aria-label={fill(labels.stockAriaLabelTemplate, {
          locations: countLabel,
          totalUnits: formatQuantity(stock.totalUnits),
          unit: unitLabel,
        })}
        leadingIcon={<StorefrontOutlinedIcon />}
        label={countLabel}
        onClick={(event) => {
          event.stopPropagation();
          setOpen(true);
        }}
        testId="pickup-stock-locations"
        title={fill(labels.stockTitleTemplate, {
          totalUnits: formatQuantity(stock.totalUnits),
          unit: unitLabel,
          locations: countLabel,
        })}
        tone="cyan"
      />
      <OpsModal
        open={open}
        onClose={() => setOpen(false)}
        title={options.title ?? labels.title}
        subtitle={fill(labels.totalUnitsTemplate, {
          locations: countLabel,
          totalUnits: formatQuantity(stock.totalUnits),
          unit: unitLabel,
        })}
        maxWidth={options.renderLocation ? "lg" : "sm"}
        dataTestId="pickup-stock-mapping-dialog"
        closeButtonLabel={labels.closeDialogLabel}
      >
        <div className={styles.pickupStockDialog}>
          {stock.locations.length > 0 ? (
            <div
              className={
                options.renderLocation
                  ? `${styles.pickupStockLocationList} ${styles.pickupStockLocationListCards}`
                  : styles.pickupStockLocationList
              }
            >
              {stock.locations.map((location, index) => (
                options.renderLocation ? (
                  <React.Fragment key={location.id ?? `${location.name}-${index}`}>
                    {options.renderLocation(location, index)}
                  </React.Fragment>
                ) : (
                  <article
                    className={styles.pickupStockLocation}
                    key={location.id ?? `${location.name}-${index}`}
                  >
                    <span className={styles.pickupStockLocationIcon} aria-hidden="true">
                      <LocationOnOutlinedIcon />
                    </span>
                    <div className={styles.pickupStockLocationDetails}>
                      <strong className={styles.pickupStockLocationName} title={location.name}>
                        {location.name}
                      </strong>
                      <span className={styles.pickupStockLocationAddress}>
                        {location.address || labels.noAddressLabel}
                      </span>
                    </div>
                    <span className={styles.pickupStockQuantity}>
                      <Inventory2OutlinedIcon aria-hidden="true" />
                      {formatQuantity(location.quantity)}
                      <span>{location.quantity === 1 ? labels.unitSingular : labels.unitPlural}</span>
                    </span>
                  </article>
                )
              ))}
            </div>
          ) : (
            <div className={styles.pickupStockEmpty}>
              <StorefrontOutlinedIcon aria-hidden="true" />
              <strong>{labels.emptyTitle}</strong>
              <span>{labels.emptyDescription}</span>
            </div>
          )}
          <div className={styles.pickupStockTotal}>
            <span>{labels.totalStockLabel}</span>
            <strong>{fill(labels.totalUnitsTemplate, {
              locations: countLabel,
              totalUnits: formatQuantity(stock.totalUnits),
              unit: unitLabel,
            })}</strong>
          </div>
        </div>
      </OpsModal>
    </>
  );
}

import { AppLink } from "../Primitives/inputs";
import {
  AppDivider,
  AppGrid,
  AppPaper,
  AppTypography,
} from "../Primitives";
import { parsePhoneNumberFromString } from "libphonenumber-js";

import styles from "../../styles/customer.module.scss";

export interface AddressDetailsViewProps {
  streetAddress: string;
  streetAddress2?: string;
  streetAddress3?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  addressType: string;
  nameOnAddress?: string;
  emailOnAddress?: string;
  phoneOnAddress?: string;
  testIdPrefix?: string;
  sectionTitle?: string;
  sectionClassName?: string;
  sectionTitleClassName?: string;
  dividerClassName?: string;
  dividerSpacerClassName?: string;
  fieldClassName?: string;
  valueClassName?: string;
}

const getCountryFlag = (countryCode?: string): string => {
  if (!countryCode || countryCode.length !== 2) return "";
  return countryCode
    .toUpperCase()
    .split("")
    .map((character) =>
      String.fromCodePoint(127397 + (character.codePointAt(0) ?? 0)),
    )
    .join("");
};

const formatPhone = (value: string): { href: string; label: string } => {
  const parsed = parsePhoneNumberFromString(value, "US");
  if (parsed?.isValid()) {
    const flag = getCountryFlag(parsed.country);
    return {
      href: `tel:${parsed.number}`,
      label: [flag, parsed.formatInternational()].filter(Boolean).join(" "),
    };
  }

  const telValue = value.replace(/[^\d+]/g, "");
  return { href: `tel:${telValue}`, label: value };
};

export const AddressDetailsView = ({
  streetAddress,
  streetAddress2,
  streetAddress3,
  city,
  state,
  postalCode,
  country,
  addressType,
  nameOnAddress,
  emailOnAddress,
  phoneOnAddress,
  testIdPrefix = "user-view-address",
  sectionTitle = "Address Details",
  sectionClassName = styles.card,
  sectionTitleClassName = styles.title,
  dividerClassName = styles.divider,
  dividerSpacerClassName = styles.dividerSpacer,
  fieldClassName = styles.field,
  valueClassName = styles.value,
}: AddressDetailsViewProps): JSX.Element => {
  const phone = phoneOnAddress?.trim() ? formatPhone(phoneOnAddress) : null;
  const values: Array<{
    key: string;
    label: string;
    value: string;
    testId: string;
    size: 6 | 12;
  }> = [
    { key: "type", label: "Address Type", value: addressType, testId: "type", size: 6 },
    { key: "name", label: "Name on Address", value: nameOnAddress ?? "", testId: "name", size: 6 },
    { key: "street", label: "Street Address", value: streetAddress, testId: "street", size: 12 },
    { key: "street2", label: "Street Address 2", value: streetAddress2 ?? "", testId: "street2", size: 12 },
    { key: "street3", label: "Street Address 3", value: streetAddress3 ?? "", testId: "street3", size: 12 },
    { key: "state", label: "State", value: state, testId: "state", size: 6 },
    { key: "city", label: "City", value: city, testId: "city", size: 6 },
    { key: "postalCode", label: "Postal Code", value: postalCode, testId: "postal-code", size: 6 },
    { key: "country", label: "Country", value: country, testId: "country", size: 6 },
  ];

  return (
    <AppPaper className={sectionClassName}>
      <AppTypography variant="subtitle1" className={sectionTitleClassName}>
        {sectionTitle}
      </AppTypography>
      <AppDivider className={dividerClassName} />
      <div className={dividerSpacerClassName} />
      <AppGrid container spacing={2}>
        {values.map((item) => (
          <AppGrid
            item
            xs={item.size}
            sm={item.size}
            key={item.key}
            className={fieldClassName}
          >
            <AppTypography variant="caption" color="text.secondary">
              {item.label}
            </AppTypography>
            <AppTypography
              variant="body2"
              className={valueClassName}
              data-test-id={`${testIdPrefix}-${item.testId}`}
            >
              {item.value || "—"}
            </AppTypography>
          </AppGrid>
        ))}
        {emailOnAddress && (
          <AppGrid item xs={6} sm={6} className={fieldClassName}>
            <AppTypography variant="caption" color="text.secondary">
              Email
            </AppTypography>
            <AppTypography variant="body2" className={valueClassName}>
              <AppLink
                href={`mailto:${emailOnAddress}`}
                className={styles.link}
                data-test-id={`${testIdPrefix}-email`}
              >
                {emailOnAddress}
              </AppLink>
            </AppTypography>
          </AppGrid>
        )}
        {phone && (
          <AppGrid item xs={6} sm={6} className={fieldClassName}>
            <AppTypography variant="caption" color="text.secondary">
              Phone
            </AppTypography>
            <AppTypography variant="body2" className={valueClassName}>
              <AppLink
                href={phone.href}
                className={styles.link}
                data-test-id={`${testIdPrefix}-phone`}
              >
                {phone.label}
              </AppLink>
            </AppTypography>
          </AppGrid>
        )}
      </AppGrid>
    </AppPaper>
  );
};

export default AddressDetailsView;

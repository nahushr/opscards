import type { ReactNode } from "react";
import {
  AppBox,
  AppDivider,
  AppPaper,
  AppTypography,
} from "../Primitives";

export interface ProductSectionField {
  id?: string;
  label?: string;
  value?: ReactNode;
  span?: number;
  [key: string]: unknown;
}

export interface SectionConfig<_TFieldValues = Record<string, unknown>> {
  id?: string;
  title?: string;
  subtitle?: string;
  fields?: Array<ProductSectionField | unknown>;
  [key: string]: unknown;
}

export type PolyFormProps<T = Record<string, unknown>> = {
  control?: unknown;
  errors?: unknown;
  setValue?: unknown;
  trigger?: unknown;
  values?: T;
};

export interface ProductBasicInfoSectionProps<
  TFieldValues = Record<string, unknown>,
> {
  header: string;
  subtitle?: string;
  sections?: Array<SectionConfig<TFieldValues>>;
  control?: unknown;
  errors?: unknown;
  disabled?: boolean;
  isView?: boolean;
  values?: TFieldValues;
  setValue?: unknown;
  trigger?: unknown;
  cardClassName?: string;
  sectionTitleClassName?: string;
  dividerClassName?: string;
  dividerSpacerClassName?: string;
  children?: ReactNode;
}

/** Renders the parent-product visual card portion of the product catalog. */
export const ProductBasicInfoSection = <
  TFieldValues = Record<string, unknown>,
>({
  header,
  subtitle,
  sections = [],
  values,
  cardClassName,
  sectionTitleClassName,
  dividerClassName,
  dividerSpacerClassName,
  children,
}: Readonly<ProductBasicInfoSectionProps<TFieldValues>>): JSX.Element => (
  <AppPaper
    elevation={0}
    className={cardClassName}
    sx={{
      p: 3,
      border: "1px solid",
      borderColor: "divider",
      borderRadius: 2,
      bgcolor: "background.paper",
    }}
  >
    <AppBox sx={{ mb: 2 }}>
      <AppTypography variant="h6" fontWeight={600} color="text.primary">
        {header}
      </AppTypography>
      {subtitle ? (
        <AppTypography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {subtitle}
        </AppTypography>
      ) : null}
    </AppBox>

    <AppDivider className={dividerClassName} sx={{ my: 2 }} />

    {sections.map((section, idx) => (
      <AppBox key={section.id ?? idx} sx={{ mb: idx < sections.length - 1 ? 3 : 1 }}>
        {section.title ? (
          <AppTypography
            variant="subtitle2"
            fontWeight={600}
            className={sectionTitleClassName}
            sx={{ mb: 1, color: "text.primary" }}
          >
            {section.title}
          </AppTypography>
        ) : null}
        {section.subtitle ? (
          <AppTypography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.5 }}>
            {section.subtitle}
          </AppTypography>
        ) : null}

        {Array.isArray(section.fields) && section.fields.length > 0 ? (
          <AppBox
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" },
              gap: 2,
            }}
          >
            {section.fields.map((field: any, fIdx: number) => {
              const val =
                field?.value ??
                (values && typeof values === "object" && field?.id ? (values as any)[field.id] : undefined);
              return (
                <AppBox
                  key={field?.id ?? fIdx}
                  sx={{
                    p: 1.5,
                    bgcolor: "grey.50",
                    borderRadius: 1,
                    border: "1px solid",
                    borderColor: "grey.200",
                  }}
                >
                  <AppTypography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                    {field?.label ?? field?.name ?? `Field ${fIdx + 1}`}
                  </AppTypography>
                  <AppTypography variant="body2" fontWeight={500} color="text.primary" sx={{ mt: 0.5 }}>
                    {val !== undefined && val !== null && val !== "" ? String(val) : "—"}
                  </AppTypography>
                </AppBox>
              );
            })}
          </AppBox>
        ) : null}

        {idx < sections.length - 1 ? (
          <AppDivider className={dividerSpacerClassName ?? dividerClassName} sx={{ mt: 2.5 }} />
        ) : null}
      </AppBox>
    ))}

    {children}
  </AppPaper>
);

export default ProductBasicInfoSection;

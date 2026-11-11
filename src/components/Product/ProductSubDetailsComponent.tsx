import { OpsText } from "../Primitives/typography";
import DOMPurify from "dompurify";
import type React from "react";
import { useState } from "react";
import { Modal, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { OpsPressable } from "../Primitives/inputs";
import { StorefrontPressable } from "../Primitives/StorefrontPressable";
import { HtmlRenderer } from "../Content/HtmlRenderer";
import { RichTextCard } from "../Content/RichTextCard";
import { OpsModal } from "../Dialog/OpsModal";

export type ProductSubDetailsRow = [label: string, value: string];

export interface ProductSubDetailsComponentData {
  productInformation: ProductSubDetailsRow[];
  specifications: ProductSubDetailsRow[];
  colorValue?: string;
  warrantyInformation?: string | null;
  returnPolicy?: string | null;
  returnWindowDays?: number;
}

export interface ProductSubDetailsComponentProps {
  data: ProductSubDetailsComponentData;
  testId?: string;
  policyTestId?: string;
}

const nativeStyles = StyleSheet.create({
  root: { minWidth: 0, paddingTop: 4, paddingBottom: 4 },
  columns: { flexDirection: "row", flexWrap: "wrap", gap: 24, paddingVertical: 4, paddingBottom: 22 },
  group: { flexGrow: 1, flexShrink: 1, flexBasis: 220, minWidth: 220 },
  groupTitle: { marginBottom: 12, color: "#78847d", fontSize: 10, fontWeight: "700", letterSpacing: 1.2 },
  row: { marginBottom: 10 },
  label: { color: "#73807f", fontSize: 12, marginBottom: 2 },
  valueRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  value: { color: "#35483f", fontSize: 12 },
  swatch: { width: 12, height: 12, flexBasis: 12, borderWidth: 1, borderColor: "rgba(0,0,0,0.1)", borderRadius: 6 },
  policies: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 10, paddingTop: 19, borderTopWidth: 1, borderTopColor: "#e5e9e5" },
  policyButton: { minHeight: 36, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, borderWidth: 1, borderColor: "#dce5dc", borderRadius: 999, backgroundColor: "#ffffff" },
  policyText: { color: "#354c40", fontSize: 13, fontWeight: "600" },
  policyIcon: { width: 16, height: 16, alignItems: "center", justifyContent: "center" },
  overlay: { flex: 1, alignItems: "center", justifyContent: "center", padding: 16, backgroundColor: "rgba(15,23,42,0.65)" },
  modal: { width: "100%", maxWidth: 760, maxHeight: "88%", overflow: "hidden", borderRadius: 16, borderWidth: 1, borderColor: "#e2e8f0", backgroundColor: "#fffefc" },
  modalHeader: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 16, paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: "#e2e8f0" },
  modalHeading: { flex: 1, minWidth: 0 },
  modalTitle: { color: "#10253d", fontSize: 20, fontWeight: "700" },
  modalSubtitle: { marginTop: 4, color: "#627285", fontSize: 13 },
  modalClose: { width: 38, height: 38, alignItems: "center", justifyContent: "center", borderRadius: 10, backgroundColor: "#f1f5f9" },
  modalCloseText: { color: "#475569", fontSize: 25 },
  modalContent: { padding: 20 },
});

/** Shared expandable product specifications and policy links. */
export function ProductSubDetailsComponent({
  data,
  testId = "product-sub-details",
  policyTestId = `${testId}-policy`,
}: ProductSubDetailsComponentProps): React.JSX.Element {
  const [openPolicyId, setOpenPolicyId] = useState<"warranty" | "returns" | null>(null);
  const [hoveredPolicyId, setHoveredPolicyId] = useState<"warranty" | "returns" | null>(null);
  const colorValue = data.colorValue;
  const warrantyHtml = DOMPurify.sanitize(data.warrantyInformation?.trim() ?? "");
  const returnPolicyHtml = DOMPurify.sanitize(data.returnPolicy?.trim() ?? "");
  const policies = [
    warrantyHtml
      ? {
          id: "warranty" as const,
          label: "Warranty",
          title: "Warranty information",
          subtitle: "Coverage, service, and exclusions",
          html: warrantyHtml,
        }
      : undefined,
    returnPolicyHtml
      ? {
          id: "returns" as const,
          label:
            data.returnWindowDays != null && data.returnWindowDays > 0
              ? `Return policy · ${data.returnWindowDays} days`
              : "Return policy",
          title: "Return policy",
          subtitle:
            data.returnWindowDays == null
              ? "Product return terms"
              : data.returnWindowDays > 0
                ? `Return window · ${data.returnWindowDays} days`
                : "Returns are not available",
          html: returnPolicyHtml,
        }
      : undefined,
  ].filter((policy): policy is NonNullable<typeof policy> => policy != null);
  const selectedPolicy = policies.find((policy) => policy.id === openPolicyId);

  if (Platform.OS === "web") {
    return (
      <div className="product-details-expanded" data-test-id={testId}>
        <div className="product-details-expanded__spec-grid">
          {data.productInformation.length > 0 && (
            <section aria-label="Product information">
              <OpsText kind="subtitle" component="h4" className="product-details-expanded__section-title">Product information</OpsText>
              <dl className="product-details-expanded__spec-list">
                {data.productInformation.map(([label, value]) => (
                  <div className="product-details-expanded__spec-row" key={label}>
                    <OpsText kind="overline" component="dt">{label}</OpsText>
                    <OpsText kind="body" component="dd">{value}</OpsText>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {data.specifications.length > 0 && (
            <section aria-label="Specifications">
              <OpsText kind="subtitle" component="h4" className="product-details-expanded__section-title">Specifications</OpsText>
              <dl className="product-details-expanded__spec-list">
                {data.specifications.map(([label, value]) => (
                  <div className="product-details-expanded__spec-row" key={label}>
                    <OpsText kind="overline" component="dt">{label}</OpsText>
                    <OpsText kind="body" component="dd">
                      {label === "Color value" && colorValue && (
                        <svg
                          className="product-details-expanded__color-swatch"
                          viewBox="0 0 12 12"
                          aria-hidden="true"
                        >
                          <circle cx="6" cy="6" r="5.5" fill={colorValue} />
                        </svg>
                      )}
                      {value}
                    </OpsText>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
        {policies.length > 0 && (
          <div
            className="product-details-expanded__policies"
            data-test-id={policyTestId}
            role="group"
            aria-label="Product policies"
          >
            {policies.map((policy) => (
              <OpsPressable
                key={policy.id}
                type="button"
                className="product-details-expanded__policy-button"
                data-test-id={`${policyTestId}-${policy.id}-button`}
                aria-label={`Open ${policy.title}`}
                aria-haspopup="dialog"
                data-policy-type={policy.id}
                style={{
                  color: policy.id === "warranty" ? "#17613f" : "#84540d",
                  background: hoveredPolicyId === policy.id
                    ? policy.id === "warranty" ? "#e4f3e7" : "#fff0cf"
                    : policy.id === "warranty" ? "#f0f8f1" : "#fff8e9",
                  borderColor: hoveredPolicyId === policy.id
                    ? policy.id === "warranty" ? "#8fbd9b" : "#dfbd76"
                    : policy.id === "warranty" ? "#b9d8c0" : "#ead7a9",
                  boxShadow: hoveredPolicyId === policy.id
                    ? "0 5px 14px rgba(30, 75, 48, 0.16)"
                    : "0 2px 6px rgba(30, 55, 37, 0.08)",
                  transform: hoveredPolicyId === policy.id ? "translateY(-1px)" : "none",
                }}
                onMouseEnter={() => setHoveredPolicyId(policy.id)}
                onMouseLeave={() => setHoveredPolicyId(null)}
                onClick={(event) => {
                  event.stopPropagation();
                  setOpenPolicyId(policy.id);
                }}
              >
                <span
                  className="product-details-expanded__policy-icon"
                  style={{
                    color: policy.id === "warranty" ? "#28734e" : "#9a681c",
                    background: policy.id === "warranty" ? "#e8f3e9" : "#fbf0d9",
                    borderRadius: 8,
                  }}
                >
                  {policy.id === "warranty" ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <polyline points="1 4 1 10 7 10" />
                      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                    </svg>
                  )}
                </span>
                <OpsText kind="inherit" component="span">{policy.label}</OpsText>
                <OpsText kind="inherit" component="span" className="product-details-expanded__policy-open-icon" aria-hidden="true">↗</OpsText>
              </OpsPressable>
            ))}
          </div>
        )}
        <OpsModal
          open={selectedPolicy != null}
          onClose={() => setOpenPolicyId(null)}
          maxWidth="md"
          fullWidth
          wrapContent
          title={selectedPolicy?.title ?? "Product policy"}
          subtitle={selectedPolicy?.subtitle}
          closeButtonLabel={`Close ${selectedPolicy?.title ?? "product policy"}`}
          dataTestId={`${policyTestId}-dialog`}
        >
          {selectedPolicy && (
            <RichTextCard title="Description" data-test-id={`${policyTestId}-content`}>
              <div dangerouslySetInnerHTML={{ __html: selectedPolicy.html }} />
            </RichTextCard>
          )}
        </OpsModal>
      </div>
    );
  }

  return (
    <View className="product-details-expanded" style={nativeStyles.root} testID={testId}>
      <View className="product-details-expanded__spec-grid" style={nativeStyles.columns}>
        <NativeDetailGroup title="Product information" items={data.productInformation} />
        <NativeDetailGroup title="Specifications" items={data.specifications} colorValue={colorValue} />
      </View>
      {policies.length > 0 && (
        <View className="product-details-expanded__policies" style={nativeStyles.policies}>
          {policies.map((policy) => (
            <StorefrontPressable
              key={policy.id}
              className="product-details-expanded__policy-button"
              style={nativeStyles.policyButton}
              onPress={() => setOpenPolicyId(policy.id)}
              accessibilityRole="button"
              accessibilityLabel={`Open ${policy.title}`}
              testID={`${policyTestId}-${policy.id}-button`}
            >
              <View style={nativeStyles.policyIcon}>
                <Text style={{ color: policy.id === "warranty" ? "#28734e" : "#9a681c" }}>
                  {policy.id === "warranty" ? "◇" : "↶"}
                </Text>
              </View>
              <Text style={nativeStyles.policyText}>{policy.label}</Text>
              <Text style={{ color: "#7b8a7e", fontSize: 12 }}>↗</Text>
            </StorefrontPressable>
          ))}
        </View>
      )}
      <Modal
        visible={selectedPolicy != null}
        transparent
        animationType="fade"
        onRequestClose={() => setOpenPolicyId(null)}
      >
        <View style={nativeStyles.overlay}>
          <View style={nativeStyles.modal}>
            <View style={nativeStyles.modalHeader}>
              <View style={nativeStyles.modalHeading}>
                <Text style={nativeStyles.modalTitle}>{selectedPolicy?.title}</Text>
                <Text style={nativeStyles.modalSubtitle}>{selectedPolicy?.subtitle}</Text>
              </View>
              <StorefrontPressable
                style={nativeStyles.modalClose}
                onPress={() => setOpenPolicyId(null)}
                accessibilityRole="button"
                accessibilityLabel={`Close ${selectedPolicy?.title ?? "policy"}`}
              >
                <Text style={nativeStyles.modalCloseText}>×</Text>
              </StorefrontPressable>
            </View>
            <ScrollView style={{ maxHeight: "65%" }} contentContainerStyle={nativeStyles.modalContent}>
              {selectedPolicy && <HtmlRenderer html={selectedPolicy.html} />}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function NativeDetailGroup({
  title,
  items,
  colorValue,
}: {
  title: string;
  items: ProductSubDetailsRow[];
  colorValue?: string;
}): React.JSX.Element | null {
  if (!items.length) return null;
  return (
    <View style={nativeStyles.group}>
      <Text style={nativeStyles.groupTitle}>{title.toUpperCase()}</Text>
      {items.map(([label, value]) => (
        <View key={label} style={nativeStyles.row}>
          <Text style={nativeStyles.label}>{label}</Text>
          <View style={nativeStyles.valueRow}>
            {label === "Color value" && colorValue && (
              <View style={[nativeStyles.swatch, { backgroundColor: colorValue }]} />
            )}
            <Text style={nativeStyles.value}>{value}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export default ProductSubDetailsComponent;

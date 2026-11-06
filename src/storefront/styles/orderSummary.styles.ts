import { StyleSheet } from "react-native";
import type { Metrics } from "./metrics";

export const createOrderSummaryStyles = (metrics: Metrics) =>
  StyleSheet.create({
    card: {
      width: "100%",
      minWidth: 0,
      backgroundColor: "#ffffff",
      borderRadius: 14,
      borderWidth: 1,
      borderColor: "#e1e8e5",
      padding: metrics.isPhone ? 16 : 22,
      gap: 16,
      shadowColor: "#172322",
      shadowOpacity: 0.04,
      shadowRadius: 6,
      elevation: 1,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    title: {
      flex: 1,
      color: "#172322",
      fontSize: metrics.isPhone ? 22 : 24,
      fontWeight: "800",
    },
    rows: {
      gap: 10,
    },
    row: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 12,
    },
    label: {
      flex: 1,
      color: "#435250",
      fontSize: 14,
      lineHeight: 20,
    },
    valueCell: {
      maxWidth: "58%",
      minWidth: 0,
      flexShrink: 1,
      alignItems: "flex-end",
    },
    value: {
      color: "#172322",
      fontSize: 14,
      fontWeight: "700",
      lineHeight: 20,
      textAlign: "right",
      flexShrink: 1,
    },
    discountValue: {
      color: "#dc2626",
    },
    divider: {
      height: 1,
      backgroundColor: "#e1e8e5",
      marginVertical: 5,
    },
    totalRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    totalLabel: {
      flex: 1,
      color: "#172322",
      fontSize: 17,
      fontWeight: "900",
    },
    totalValue: {
      color: "#127c78",
      fontSize: metrics.isPhone ? 20 : 22,
      fontWeight: "900",
      textAlign: "right",
      flexShrink: 1,
    },
    footer: {
      gap: 8,
    },
  });

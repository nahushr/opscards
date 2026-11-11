import { OpsText } from "../Primitives/typography";
import type { JSX } from "react";
import styles from "../../styles/discussions.module.scss";

interface ChatTypingIndicatorProps {
  label?: string;
}

export const ChatTypingIndicator = ({ label = "AI assistant is thinking" }: ChatTypingIndicatorProps): JSX.Element => (
  <output aria-label={label} className={styles.indicator}>
    <span aria-hidden="true" className={styles.dots}><i /><i /><i /></span>
    <OpsText kind="inherit" component="span">{label}</OpsText>
  </output>
);

export default ChatTypingIndicator;

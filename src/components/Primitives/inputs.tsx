import { type ReactNode } from "react";
import Button, { type ButtonProps } from "@mui/material/Button";
import IconButton, { type IconButtonProps } from "@mui/material/IconButton";
import TextField, { type TextFieldProps } from "@mui/material/TextField";
import Select, { type SelectProps } from "@mui/material/Select";
import MenuItem, { type MenuItemProps } from "@mui/material/MenuItem";
import FormControl, { type FormControlProps } from "@mui/material/FormControl";
import InputLabel, { type InputLabelProps } from "@mui/material/InputLabel";
import Checkbox, { type CheckboxProps } from "@mui/material/Checkbox";
import Radio, { type RadioProps } from "@mui/material/Radio";
import RadioGroup, { type RadioGroupProps } from "@mui/material/RadioGroup";
import FormControlLabel, { type FormControlLabelProps } from "@mui/material/FormControlLabel";
import Switch, { type SwitchProps } from "@mui/material/Switch";
import Slider, { type SliderProps } from "@mui/material/Slider";
import Rating, { type RatingProps } from "@mui/material/Rating";
import ButtonGroup, { type ButtonGroupProps } from "@mui/material/ButtonGroup";
import InputAdornment, { type InputAdornmentProps } from "@mui/material/InputAdornment";
import Autocomplete, { type AutocompleteProps } from "@mui/material/Autocomplete";

export {
  Button as AppButton,
  type ButtonProps as AppButtonProps,
  IconButton as AppIconButton,
  type IconButtonProps as AppIconButtonProps,
  TextField as AppTextField,
  type TextFieldProps as AppTextFieldProps,
  Select as AppSelect,
  type SelectProps as AppSelectProps,
  MenuItem as AppMenuItem,
  type MenuItemProps as AppMenuItemProps,
  FormControl as AppFormControl,
  type FormControlProps as AppFormControlProps,
  InputLabel as AppInputLabel,
  type InputLabelProps as AppInputLabelProps,
  Checkbox as AppCheckbox,
  type CheckboxProps as AppCheckboxProps,
  Radio as AppRadio,
  type RadioProps as AppRadioProps,
  RadioGroup as AppRadioGroup,
  type RadioGroupProps as AppRadioGroupProps,
  FormControlLabel as AppFormControlLabel,
  type FormControlLabelProps as AppFormControlLabelProps,
  Switch as AppSwitch,
  type SwitchProps as AppSwitchProps,
  Slider as AppSlider,
  type SliderProps as AppSliderProps,
  Rating as AppRating,
  type RatingProps as AppRatingProps,
  ButtonGroup as AppButtonGroup,
  type ButtonGroupProps as AppButtonGroupProps,
  InputAdornment as AppInputAdornment,
  type InputAdornmentProps as AppInputAdornmentProps,
  Autocomplete as AppAutocomplete,
  type AutocompleteProps as AppAutocompleteProps,
};


export interface SelectOption {
  label: string;
  value: string | number;
}

export interface SelectInputProps extends Omit<SelectProps, "onChange"> {
  label?: string;
  options?: readonly SelectOption[];
  onChange?: ((value: any) => void) | ((event: any) => void);
  SelectProps?: any;
}

export function SelectInput({
  label,
  options = [],
  onChange,
  value,
  SelectProps: _selectProps,
  ...rest
}: Readonly<SelectInputProps>) {
  return (
    <FormControl fullWidth size="small">
      {label && <InputLabel>{label}</InputLabel>}
      <Select
        label={label}
        value={value ?? ""}
        onChange={(e) => onChange?.(e)}
        {...rest}
      >
        {options.map((opt) => (
          <MenuItem key={String(opt.value)} value={opt.value}>
            {opt.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

export interface RadioInputProps extends RadioProps {
  label?: string;
}

export function RadioInput({ label, ...rest }: Readonly<RadioInputProps>) {
  if (!label) return <Radio {...rest} />;
  return <FormControlLabel control={<Radio {...rest} />} label={label} />;
}

export function TextFieldInput(props: Readonly<TextFieldProps>) {
  return <TextField fullWidth size="small" variant="outlined" {...props} />;
}

export function CurrencyNumberInput({
  currency = "$",
  compact: _compact,
  InputProps,
  ...props
}: Readonly<TextFieldProps & { currency?: string; compact?: boolean }>) {
  const symbol =
    currency === "INR"
      ? "₹"
      : currency === "EUR"
      ? "€"
      : currency === "GBP"
      ? "£"
      : currency;
  return (
    <TextField
      fullWidth
      size="small"
      type="number"
      variant="outlined"
      InputProps={{
        startAdornment: <InputAdornment position="start">{symbol}</InputAdornment>,
        ...InputProps,
      }}
      {...props}
    />
  );
}

export const BlueButton = ({
  label,
  children,
  ...props
}: ButtonProps & { label?: ReactNode }) => (
  <Button variant="contained" color="primary" {...props}>
    {label ?? children}
  </Button>
);

export const RedButton = ({
  label,
  children,
  ...props
}: ButtonProps & { label?: ReactNode }) => (
  <Button variant="contained" color="error" {...props}>
    {label ?? children}
  </Button>
);

export const GrayButton = ({
  label,
  children,
  ...props
}: ButtonProps & { label?: ReactNode }) => (
  <Button variant="outlined" color="inherit" {...props}>
    {label ?? children}
  </Button>
);

export const LinkButton = ({
  children,
  href,
  ...props
}: ButtonProps & { href?: string }) => (
  <Button
    component={href ? "a" : "button"}
    href={href}
    variant="text"
    size="small"
    {...props}
  >
    {children}
  </Button>
);

export function AddressFormController({
  children,
}: Readonly<{ children?: ReactNode; [key: string]: any }>) {
  return <>{children}</>;
}

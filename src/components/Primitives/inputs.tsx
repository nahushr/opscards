import { forwardRef, useState, type ButtonHTMLAttributes, type ComponentProps, type InputHTMLAttributes, type ReactNode } from "react";
import {
  PolyFormPressable,
  type PolyFormPressableProps,
} from "@simplishelf/polyform/buttons";
import {
  CurrencyNumberInput as PolyFormCurrencyNumberInput,
  RadioInput as PolyFormRadioInput,
  SelectInput as PolyFormSelectInput,
  SliderInput as PolyFormSliderInput,
  TextFieldInput as PolyFormTextFieldInput,
  NumberStepperInput as PolyFormNumberStepperInput,
  CheckboxInput as PolyFormCheckboxInput,
  SearchInput as PolyFormSearchInput,
} from "@simplishelf/polyform";
import {
  AppAutocomplete,
  AppButton,
  AppButtonBase,
  AppButtonGroup,
  AppFab,
  AppCheckbox as PolyFormCheckbox,
  AppFormControl,
  AppFormControlLabel,
  AppFormGroup,
  AppFormHelperText,
  AppFormLabel,
  AppIconButton,
  AppInputAdornment,
  AppInputBase,
  AppInputLabel,
  AppLink,
  AppMenuItem,
  AppRadio,
  AppRadioGroup,
  AppRating,
  AppSelect,
  AppSwitch,
  AppTextField,
  AppToggleButton,
  AppToggleButtonGroup,
  type AutocompleteProps,
  type ButtonProps,
  type ButtonGroupProps,
  type CheckboxProps,
  type IconButtonProps,
  type InputAdornmentProps,
  type InputLabelProps,
  type RadioGroupProps,
  type RadioProps,
  type RatingProps,
  type SelectProps,
  type SwitchProps,
  type TextFieldProps,
} from "@simplishelf/polyform/mui";
import {
  BlueButton,
  GridActionButton,
  IconButton,
  LinkButton,
  RedButton,
  PolyFormButton,
  type PolyFormButtonProps,
} from "@simplishelf/polyform/buttons";
import type {
  CurrencyNumberInputProps as PolyFormCurrencyNumberInputProps,
  SelectInputProps as PolyFormSelectInputProps,
  TextFieldInputProps as PolyFormTextFieldInputProps,
  NumberStepperInputProps as PolyFormNumberStepperInputProps,
  CheckboxInputProps as PolyFormCheckboxInputProps,
  SearchInputProps as PolyFormSearchInputProps,
} from "@simplishelf/polyform";

export {
  AppAutocomplete,
  AppButton,
  AppButtonBase,
  AppButtonGroup,
  AppFab,
  AppFormControl,
  AppFormControlLabel,
  AppFormGroup,
  AppFormHelperText,
  AppFormLabel,
  AppIconButton,
  AppInputAdornment,
  AppInputBase,
  AppInputLabel,
  AppLink,
  AppMenuItem,
  AppRadio,
  AppRadioGroup,
  AppRating,
  AppSelect,
  AppSwitch,
  AppTextField,
  AppToggleButton,
  AppToggleButtonGroup,
  BlueButton,
  GridActionButton,
  IconButton,
  LinkButton,
  RedButton,
  PolyFormButton,
  PolyFormNumberStepperInput as NumberStepperInput,
  PolyFormCheckboxInput as CheckboxInput,
  PolyFormSearchInput as SearchInput,
};

export type {
  PolyFormButtonProps,
  PolyFormNumberStepperInputProps as NumberStepperInputProps,
  PolyFormCheckboxInputProps as CheckboxInputProps,
  PolyFormSearchInputProps as SearchInputProps,
};

export type AppAutocompleteProps<T> = AutocompleteProps<T, boolean | undefined, boolean | undefined, boolean | undefined>;
export type AppButtonGroupProps = ButtonGroupProps;
export type AppButtonProps = ButtonProps;
export type AppFabProps = ComponentProps<typeof AppFab>;
export type AppCheckboxProps = CheckboxProps & {
  slotProps?: {
    htmlInput?: InputHTMLAttributes<HTMLInputElement>;
  };
};

/** Bridges MUI X's `htmlInput` checkbox slot to the MUI 5 Checkbox API. */
export const AppCheckbox = forwardRef<HTMLButtonElement, AppCheckboxProps>(
  function AppCheckbox({ slotProps, inputProps, ...props }, ref): JSX.Element {
    return (
      <PolyFormCheckbox
        {...props}
        inputProps={{ ...inputProps, ...slotProps?.htmlInput }}
        ref={ref}
      />
    );
  },
);
export type AppFormControlLabelProps = ComponentProps<typeof AppFormControlLabel>;
export type AppFormControlProps = ComponentProps<typeof AppFormControl>;
export type AppFormGroupProps = ComponentProps<typeof AppFormGroup>;
export type AppFormHelperTextProps = ComponentProps<typeof AppFormHelperText>;
export type AppFormLabelProps = ComponentProps<typeof AppFormLabel>;
export type AppIconButtonProps = IconButtonProps;
export type AppInputAdornmentProps = InputAdornmentProps;
export type AppInputBaseProps = ComponentProps<typeof AppInputBase>;
export type AppInputLabelProps = InputLabelProps;
export type AppRadioProps = RadioProps;
export type AppRadioGroupProps = RadioGroupProps;
export type AppRatingProps = RatingProps;
export type AppSelectProps = SelectProps;
export type AppSliderProps = ComponentProps<typeof PolyFormSliderInput>;
export type AppSwitchProps = SwitchProps;
export type AppTextFieldProps = TextFieldProps;
export type AppToggleButtonProps = ComponentProps<typeof AppToggleButton>;
export type AppToggleButtonGroupProps = ComponentProps<typeof AppToggleButtonGroup>;
export type TextFieldInputProps = PolyFormTextFieldInputProps;
export type SelectInputProps = PolyFormSelectInputProps;
export type CurrencyNumberInputProps = PolyFormCurrencyNumberInputProps;

// Keep the historical alias while resolving it to PolyForm's configured slider input.
export { PolyFormSliderInput as AppSlider };

/** Uses PolyForm's pressable while retaining the familiar HTML button API. */
export const OpsPressable = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(function OpsPressable({
  onClick,
  role,
  type: _type,
  "aria-label": ariaLabel,
  "aria-pressed": ariaPressed,
  "aria-checked": ariaChecked,
  "aria-expanded": ariaExpanded,
  ...props
}, ref): JSX.Element {
  const accessibilityState: PolyFormPressableProps["accessibilityState"] = {
    ...(typeof ariaPressed === "boolean" ? { selected: ariaPressed } : {}),
    ...(typeof ariaChecked === "boolean" ? { checked: ariaChecked } : {}),
    ...(typeof ariaExpanded === "boolean" ? { expanded: ariaExpanded } : {}),
  };

  return (
    <PolyFormPressable
      {...(props as PolyFormPressableProps)}
      ref={ref}
      type={_type}
      onPress={onClick}
      accessibilityLabel={ariaLabel}
      accessibilityRole={role}
      accessibilityState={accessibilityState}
    />
  );
});

/** Compatibility defaults; the rendered field and its behavior come from PolyForm. */
export function TextFieldInput(props: Readonly<TextFieldInputProps>): JSX.Element {
  return (
    <PolyFormTextFieldInput
      size="small"
      variant="outlined"
      formatNumber={false}
      {...props}
    />
  );
}

export function SelectInput(props: Readonly<SelectInputProps>): JSX.Element {
  const [menuWidth, setMenuWidth] = useState<number | undefined>(undefined);

  return (
    <PolyFormSelectInput
      size="small"
      variant="outlined"
      {...props}
      SelectProps={{
        ...props.SelectProps,
        onOpen: (event) => {
          const target = event.currentTarget as HTMLElement | null;
          const rect = target?.getBoundingClientRect();
          if (rect && rect.width > 0) {
            setMenuWidth(Math.round(rect.width));
          }
          props.SelectProps?.onOpen?.(event);
        },
        MenuProps: {
          anchorOrigin: { vertical: "bottom", horizontal: "left" },
          transformOrigin: { vertical: "top", horizontal: "left" },
          ...props.SelectProps?.MenuProps,
          PaperProps: {
            ...props.SelectProps?.MenuProps?.PaperProps,
            style: {
              ...(menuWidth ? { width: menuWidth, minWidth: menuWidth, maxWidth: menuWidth } : {}),
              ...props.SelectProps?.MenuProps?.PaperProps?.style,
            },
          },
        },
      }}
    />
  );
}

export function RadioInput(props: Readonly<ComponentProps<typeof PolyFormRadioInput>>): JSX.Element {
  return <PolyFormRadioInput {...props} />;
}

export function CurrencyNumberInput(
  props: Readonly<CurrencyNumberInputProps>,
): JSX.Element {
  return (
    <PolyFormCurrencyNumberInput
      size="small"
      variant="outlined"
      {...props}
    />
  );
}

export const GrayButton = ({
  label,
  children,
  ...props
}: ButtonProps & { label?: ReactNode }): JSX.Element => (
  <AppButton variant="outlined" color="inherit" {...props}>
    {label ?? children}
  </AppButton>
);

export function AddressFormController({
  children,
}: Readonly<{ children?: ReactNode; [key: string]: unknown }>): JSX.Element {
  return <>{children}</>;
}

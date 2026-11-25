import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  FormLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import MedicalInformationOutlinedIcon from "@mui/icons-material/MedicalInformationOutlined";
import PregnantWomanOutlinedIcon from "@mui/icons-material/PregnantWomanOutlined";
import FamilyRestroomOutlinedIcon from "@mui/icons-material/FamilyRestroomOutlined";
import VaccinesOutlinedIcon from "@mui/icons-material/VaccinesOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";

// ----- Type definitions — crs.types.ts -----
export type YesNo = "yes" | "no" | null;
export type BirthWeightUnit = "kg" | "lb";

export interface CongenitalHeartDiseaseTypes {
  pda: boolean;
  vsd: boolean;
  cchd: boolean;
  ps: boolean;
  others: boolean;
  othersSpecify: string;
}

// Group A: Clinical Information
export interface CRSGroupA {
  congenitalHeartDisease: YesNo;
  congenitalHeartDiseaseTypes: CongenitalHeartDiseaseTypes;
  cataract: YesNo;
  congenitalGlaucoma: YesNo;
  pigmentaryRetinopathy: YesNo;
  hearingImpairment: YesNo;
}

// Birth Details of Clinical Information
export interface CRSBirthDetails {
  birthWeight: string;
  birthWeightUnit: BirthWeightUnit;
  isChildDead: YesNo;
  dateOfDeath: string;
}

// Group B of Clinical Information
export interface CRSGroupB {
  purpura: YesNo;
  splenomegaly: YesNo;
  microcephaly: YesNo;
  mentalRetardation: YesNo;
  meningoencephalitis: YesNo;
  radiolucentBoneDisease: YesNo;
  jaundiceWithin24Hours: YesNo;
  otherAbnormalities: YesNo;
  otherAbnormalitiesDescription: string;
}

// CRS Clinical Information Full Form Data
export interface CRSClinicalInformation {
  groupA: CRSGroupA;
  birthDetails: CRSBirthDetails;
  groupB: CRSGroupB;
}

// Basic Maternal History
export interface CRSBasicMaternalInformation {
  motherAge: string;
  previousPregnancies: string;
}

// Maternal History - Exposure During Pregnancy
export interface CRSExposureDuringPregnancy {
  exposedToRashIllness: YesNo;
  rubellaLaboratoryConfirmed: YesNo;
  exposurePregnancyMonth: string;
  maternalRashIllness: YesNo;
  maternalRashPregnancyMonth: string;
}

// CRS Maternal History Full Form Data
export interface CRSMaternalHistory {
  exposureDuringPregnancy: CRSExposureDuringPregnancy;
  basicInformation: CRSBasicMaternalInformation;
}

// The Measles vaccination-history component belongs to the host Facility Portal.
// Its data is deliberately NOT duplicated in this CRS-specific form state.
export interface CRSFormData {
  clinicalInformation: CRSClinicalInformation;
  maternalHistory: CRSMaternalHistory;
}

// ----- Initial data and question options — crs.constants.ts -----
export const initialCRSFormData: CRSFormData = {
  clinicalInformation: {
    groupA: {
      congenitalHeartDisease: null,
      congenitalHeartDiseaseTypes: {
        pda: false,
        vsd: false,
        cchd: false,
        ps: false,
        others: false,
        othersSpecify: "",
      },
      cataract: null,
      congenitalGlaucoma: null,
      pigmentaryRetinopathy: null,
      hearingImpairment: null,
    },
    birthDetails: {
      birthWeight: "",
      birthWeightUnit: "kg",
      // status: "alive",
      isChildDead: "no", // OFF initially; Date of Death becomes mandatory only when ON.
      dateOfDeath: "",
    },
    groupB: {
      purpura: null,
      splenomegaly: null,
      microcephaly: null,
      mentalRetardation: null,
      meningoencephalitis: null,
      radiolucentBoneDisease: null,
      jaundiceWithin24Hours: null,
      otherAbnormalities: null,
      otherAbnormalitiesDescription: "",
    },
  },
  maternalHistory: {
    exposureDuringPregnancy: {
      exposedToRashIllness: "no", // OFF initially; pregnancy month is mandatory only when ON.
      exposurePregnancyMonth: "",
      rubellaLaboratoryConfirmed: null,
      maternalRashIllness: "no", // OFF by default; ON is "yes".
      maternalRashPregnancyMonth: "",
    },
    basicInformation: {
      motherAge: "",
      previousPregnancies: "",
    },
  },
};

export const congenitalHeartDiseaseOptions = [
  { key: "pda", label: "PDA" },
  { key: "vsd", label: "VSD" },
  { key: "cchd", label: "CCHD" },
  { key: "ps", label: "PS" },
  { key: "others", label: "Others" },
] as const;

export const groupBOptions = [
  { key: "purpura", label: "Purpura" },
  { key: "splenomegaly", label: "Splenomegaly" },
  { key: "microcephaly", label: "Microcephaly" },
  { key: "mentalRetardation", label: "Mental Retardation" },
  { key: "meningoencephalitis", label: "Meningoencephalitis" },
  { key: "radiolucentBoneDisease", label: "Radiolucent Bone Disease" },
  {
    key: "jaundiceWithin24Hours",
    label: "Jaundice (within 24 hours after birth)",
  },
  { key: "otherAbnormalities", label: "Other Abnormalities" },
] as const;

// Shared design tokens: one location for all CRS typography sizing and weights.
export const CRS_FONT_SIZE = {
  helper: 12,
  small: 13,
  body: 14,
  cardTitle: 16,
  sectionTitle: 20,
  pageTitle: 18,
} as const;

export const CRS_FONT_WEIGHT = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
} as const;

const requiredLabelSx = {
  display: "block",
  color: "#0f172a",
  fontSize: CRS_FONT_SIZE.body,
  fontWeight: CRS_FONT_WEIGHT.semibold,
  "& .MuiFormLabel-asterisk": {
    color: "#d32f2f",
    marginLeft: "4px",
  },
  "&.Mui-focused": { color: "#0f172a" },
} as const;

// ----- Shared TextField styles — crs.styles.ts -----
export const compactTextFieldSx = {
  "& .MuiInputBase-root": {
    fontSize: CRS_FONT_SIZE.body,
  },
  "& .MuiInputLabel-root": {
    fontSize: CRS_FONT_SIZE.body,
  },
  "& .MuiFormHelperText-root": {
    marginLeft: 0,
    fontSize: CRS_FONT_SIZE.helper,
  },
};

export const whiteTextFieldSx = {
  "& .MuiOutlinedInput-root": {
    backgroundColor: "#ffffff",
    borderRadius: "2px",
    "& fieldset": {
      borderColor: "#cfd6df",
    },
    "&:hover fieldset": {
      borderColor: "#9ca8b6",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#0b63c7",
      borderWidth: "1px",
    },
  },
  "& .MuiInputBase-input": {
    fontSize: CRS_FONT_SIZE.body,
  },
  "& .MuiFormHelperText-root": {
    marginLeft: 0,
  },
};

// The maternal rash switch starts OFF ("no") and is ON only for "yes".
// Group A must have five answered questions before screening can exclude a case.
// Group B appears only when all five have answers and at least one is Yes.
export function getCRSScreeningState(data: CRSFormData) {
  const groupA = data.clinicalInformation.groupA;
  const answers: YesNo[] = [
    groupA.congenitalHeartDisease,
    groupA.cataract,
    groupA.congenitalGlaucoma,
    groupA.pigmentaryRetinopathy,
    groupA.hearingImpairment,
  ];
  const allAnswered = answers.every((answer) => answer !== null);
  const anyYes = answers.some((answer) => answer === "yes");
  const allNo = allAnswered && answers.every((answer) => answer === "no");
  const rash = data.maternalHistory.exposureDuringPregnancy.maternalRashIllness;

  return {
    allAnswered,
    anyYes,
    allNo,
    showGroupB: allAnswered && anyYes,
    notConfirmed: allNo && rash === "no",
  };
}

export const CRS_SCREENING_MESSAGE =
  "Based on the recorded findings, the child has none of the five Group A features and the mother did not report a maculopapular rash illness with fever during pregnancy. Under this form's screening rule, the suspected case does not meet the specified CRS screening criteria. This is not a definitive clinical diagnosis.";

// ----- Validation — crsValidation.ts -----
function isValidDateFormat(value: string): boolean {
  return /^\d{2}-\d{2}-\d{4}$/.test(value);
}

function isValidCalendarDate(value: string): boolean {
  if (!isValidDateFormat(value)) {
    return false;
  }

  const [dayString, monthString, yearString] = value.split("-");
  const day = Number(dayString);
  const month = Number(monthString);
  const year = Number(yearString);

  if (
    !Number.isInteger(day) ||
    !Number.isInteger(month) ||
    !Number.isInteger(year)
  ) {
    return false;
  }

  if (year < 1000 || year > 9999) {
    return false;
  }

  if (month < 1 || month > 12) {
    return false;
  }

  const daysInMonth = new Date(year, month, 0).getDate();

  return day >= 1 && day <= daysInMonth;
}

function validateDateValue(value: string): string | undefined {
  if (!value.trim()) {
    return undefined;
  }

  if (!isValidDateFormat(value)) {
    return "Enter the date in DD-MM-YYYY format.";
  }

  if (!isValidCalendarDate(value)) {
    return "Enter a valid calendar date.";
  }

  if (isFutureDate(value)) {
    return "Future dates are not allowed.";
  }
  return undefined;
}

export function isFutureDate(value: string): boolean {
  if (!isValidDateFormat(value) || !isValidCalendarDate(value)) {
    return false;
  }

  const [day, month, year] = value.split("-").map(Number);
  const enteredDate = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  enteredDate.setHours(0, 0, 0, 0);

  return enteredDate > today;
}

export interface CRSValidationErrors {
  clinicalInformation: {
    groupA: {
      othersSpecify?: string;
    };
    birthDetails: {
      birthWeight?: string;
      dateOfDeath?: string;
    };
    groupB: {
      otherAbnormalitiesDescription?: string;
    };
  };
  maternalHistory: {
    exposureDuringPregnancy: {
      exposurePregnancyMonth?: string;
      maternalRashPregnancyMonth?: string;
    };
    basicInformation: {
      motherAge?: string;
      previousPregnancies?: string;
    };
  };
}

export interface CRSValidationResult {
  errors: CRSValidationErrors;
  isValid: boolean;
}

function createEmptyErrors(): CRSValidationErrors {
  return {
    clinicalInformation: {
      groupA: {},
      birthDetails: {},
      groupB: {},
    },
    maternalHistory: {
      exposureDuringPregnancy: {},
      basicInformation: {},
    },
  };
}

function isPositiveNumber(value: string): boolean {
  const parsedValue = Number(value);

  return Number.isFinite(parsedValue) && parsedValue > 0;
}

function isPositiveInteger(value: string): boolean {
  const parsedValue = Number(value);

  return Number.isInteger(parsedValue) && parsedValue > 0;
}

function isValidPreviousPregnancies(value: string): boolean {
  const parsedValue = Number(value);

  return Number.isInteger(parsedValue) && parsedValue >= 0 && parsedValue <= 12;
}

function isValidPregnancyMonth(value: string): boolean {
  const parsedValue = Number(value);

  return Number.isInteger(parsedValue) && parsedValue >= 0 && parsedValue <= 10;
}

function containsError(value: unknown): boolean {
  if (typeof value === "string") {
    return value.length > 0;
  }

  if (typeof value === "object" && value !== null) {
    return Object.values(value).some(containsError);
  }

  return false;
}

function pregnancyMonthError(value: string): string | undefined {
  if (!value) return "Month during pregnancy is required.";
  if (!isValidPregnancyMonth(value))
    return "Enter a pregnancy month from 0 to 10.";
  return undefined;
}

export function validateCRSForm(formData: CRSFormData): CRSValidationResult {
  const errors = createEmptyErrors();
  const screening = getCRSScreeningState(formData);
  const { groupA, birthDetails, groupB } = formData.clinicalInformation;
  const { exposureDuringPregnancy: exposure, basicInformation: basic } =
    formData.maternalHistory;

  if (screening.notConfirmed) {
    // This pathway is stopped by screening. Hidden/unnecessary fields are not validated.
    return { errors, isValid: false };
  }

  if (
    groupA.congenitalHeartDisease === "yes" &&
    groupA.congenitalHeartDiseaseTypes.others &&
    !groupA.congenitalHeartDiseaseTypes.othersSpecify.trim()
  ) {
    errors.clinicalInformation.groupA.othersSpecify =
      "Please specify the other heart disease.";
  }

  if (!birthDetails.birthWeight.trim()) {
    errors.clinicalInformation.birthDetails.birthWeight =
      "Birth weight is required.";
  } else if (!isPositiveNumber(birthDetails.birthWeight)) {
    errors.clinicalInformation.birthDetails.birthWeight =
      "Birth weight must be greater than 0.";
  }

  if (birthDetails.isChildDead === "yes") {
    const error = birthDetails.dateOfDeath.trim()
      ? validateDateValue(birthDetails.dateOfDeath)
      : "Date of death is required.";
    if (error) errors.clinicalInformation.birthDetails.dateOfDeath = error;
  }

  // Do not validate Group B until it is actually visible.
  if (
    screening.showGroupB &&
    groupB.otherAbnormalities === "yes" &&
    !groupB.otherAbnormalitiesDescription.trim()
  ) {
    errors.clinicalInformation.groupB.otherAbnormalitiesDescription =
      "Please describe the other abnormality.";
  }

  const pregnancyErrors = errors.maternalHistory.exposureDuringPregnancy;
  if (exposure.exposedToRashIllness === "yes") {
    const error = pregnancyMonthError(exposure.exposurePregnancyMonth);
    if (error) pregnancyErrors.exposurePregnancyMonth = error;
  }
  if (exposure.maternalRashIllness === "yes") {
    const error = pregnancyMonthError(exposure.maternalRashPregnancyMonth);
    if (error) pregnancyErrors.maternalRashPregnancyMonth = error;
  }

  const basicErrors = errors.maternalHistory.basicInformation;
  if (!basic.motherAge.trim()) {
    basicErrors.motherAge = "Mother's age is required.";
  } else if (!isPositiveInteger(basic.motherAge)) {
    basicErrors.motherAge = "Mother's age must be a positive whole number.";
  }

  if (!basic.previousPregnancies.trim()) {
    basicErrors.previousPregnancies =
      "Number of previous pregnancies is required.";
  } else if (!isValidPreviousPregnancies(basic.previousPregnancies)) {
    basicErrors.previousPregnancies =
      "Number of previous pregnancies must be between 0 and 12.";
  }

  return { errors, isValid: !containsError(errors) };
}

// ----- Submit-only completeness validation -----
type CRSSubmissionErrors = Record<string, string>;

function getCRSSubmissionErrors(
  data: CRSFormData,
  errors: CRSValidationErrors,
): CRSSubmissionErrors {
  const result: CRSSubmissionErrors = {};
  const add = (id: string, message?: string) => {
    if (message) result[id] = message;
  };
  const missingChoice = (value: YesNo) =>
    value === null ? "Please select Yes or No." : undefined;

  const screening = getCRSScreeningState(data);
  if (screening.notConfirmed) return result;

  const { groupA, groupB } = data.clinicalInformation;
  const { exposureDuringPregnancy: exposure } = data.maternalHistory;
  const clinicalErrors = errors.clinicalInformation;
  const maternalErrors = errors.maternalHistory;

  add(
    "groupA.congenitalHeartDisease",
    missingChoice(groupA.congenitalHeartDisease),
  );
  if (groupA.congenitalHeartDisease === "yes") {
    const diseaseTypes = groupA.congenitalHeartDiseaseTypes;
    if (!congenitalHeartDiseaseOptions.some(({ key }) => diseaseTypes[key])) {
      add(
        "groupA.congenitalHeartDiseaseTypes",
        "Select at least one heart disease type.",
      );
    }
    add("groupA.othersSpecify", clinicalErrors.groupA.othersSpecify);
  }
  for (const { key } of groupAQuestions) {
    add(`groupA.${key}`, missingChoice(groupA[key]));
  }

  // This is why hidden Group B cards can no longer cause submit-time errors.
  if (screening.showGroupB) {
    for (const { key } of groupBOptions) {
      add(`groupB.${key}`, missingChoice(groupB[key]));
    }
    add(
      "groupB.otherAbnormalitiesDescription",
      clinicalErrors.groupB.otherAbnormalitiesDescription,
    );
  }

  add("birthDetails.birthWeight", clinicalErrors.birthDetails.birthWeight);
  // The child-death switch is optional and starts OFF; only Date of Death is required when ON.
  add("birthDetails.dateOfDeath", clinicalErrors.birthDetails.dateOfDeath);
  add("maternal.motherAge", maternalErrors.basicInformation.motherAge);
  add(
    "maternal.previousPregnancies",
    maternalErrors.basicInformation.previousPregnancies,
  );

  for (const { key, monthKey } of exposureQuestions) {
    if (exposure[key] === "yes") {
      add(
        `maternal.${monthKey}`,
        maternalErrors.exposureDuringPregnancy[monthKey],
      );
    }
  }
  if (exposure.maternalRashIllness === "yes") {
    add(
      "maternal.rubellaLaboratoryConfirmed",
      missingChoice(exposure.rubellaLaboratoryConfirmed),
    );
  }
  return result;
}

// Change the border only for invalid fields after Submit Now is pressed.
const invalidCardSx = { borderColor: "#d32f2f", borderWidth: "2px" } as const;

// ----- Weight conversion — weightConversion.ts -----
export function convertWeightToPounds(
  weight: string,
  unit: BirthWeightUnit,
): number | null {
  const numericWeight = Number(weight);

  if (!Number.isFinite(numericWeight) || numericWeight <= 0) {
    return null;
  }

  if (unit === "lb") {
    return Number(numericWeight.toFixed(2));
  }

  const pounds = numericWeight * 2.2046226218;

  return Number(pounds.toFixed(2));
}

// ----- Reusable CRS UI field components (all in this file) -----

// CheckboxField (inlined from CheckboxField(3).tsx)
interface CheckboxFieldProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function CheckboxField({
  label,
  checked,
  onChange,
  disabled = false,
}: CheckboxFieldProps) {
  return (
    <FormControlLabel
      label={label}
      sx={{
        m: 0,
        alignItems: "center",
        "& .MuiFormControlLabel-label": {
          fontSize: CRS_FONT_SIZE.small,
          color: "#2c3b4b",
        },
      }}
      control={
        <Checkbox
          size="small"
          checked={checked}
          disabled={disabled}
          onChange={(_, checked) => onChange(checked)}
          sx={{
            p: "5px",
            mr: "4px",
            color: "#94a3b8",
            "&.Mui-checked": { color: "#12608f" },
          }}
        />
      }
    />
  );
}

// DateField (inlined from DateField(3).tsx)
interface DateFieldProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  error?: boolean;
  helperText?: string;
}

function getTodayNativeDate(): string {
  const today = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");

  return `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
}

function convertNativeDateToDisplay(value: string): string {
  if (!value) return "";

  const [year, month, day] = value.split("-");
  return year && month && day ? `${day}-${month}-${year}` : "";
}

function isFutureDisplayDate(value: string): boolean {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
  if (!match) return false;

  const [, day, month, year] = match;
  const enteredDate = new Date(+year, +month - 1, +day);
  const today = new Date();

  today.setHours(0, 0, 0, 0);
  return enteredDate > today;
}

export function DateField({
  label,
  value,
  onChange,
  disabled = false,
  required = false,
  error = false,
  helperText,
}: DateFieldProps) {
  const calendarInputRef = useRef<HTMLInputElement>(null);

  const handleCalendarClick = () => {
    if (disabled || !calendarInputRef.current) return;

    const input = calendarInputRef.current;

    try {
      input.showPicker();
    } catch {
      input.click();
    }
  };

  return (
    <Box sx={{ position: "relative" }}>
      <TextField
        fullWidth
        size="small"
        label={label}
        value={value}
        disabled={disabled}
        required={required}
        error={error}
        helperText={helperText}
        placeholder="DD-MM-YYYY"
        onChange={(event) =>
          onChange(event.target.value.replace(/[^0-9-]/g, "").slice(0, 10))
        }
        onBlur={() => {
          if (isFutureDisplayDate(value)) onChange("");
        }}
        sx={{
          "& .MuiOutlinedInput-root": {
            bgcolor: "#fff",
          },
        }}
        slotProps={{
          htmlInput: {
            maxLength: 10,
            inputMode: "numeric",
            "aria-label": `${label} in DD-MM-YYYY format`,
          },
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  edge="end"
                  size="small"
                  disabled={disabled}
                  onClick={handleCalendarClick}
                  aria-label={`Open calendar for ${label}`}
                  title="Open calendar"
                >
                  <CalendarMonthOutlinedIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />

      <Box
        component="input"
        ref={calendarInputRef}
        type="date"
        max={getTodayNativeDate()}
        onChange={(event) =>
          onChange(convertNativeDateToDisplay(event.target.value))
        }
        tabIndex={-1}
        aria-hidden="true"
        sx={{
          position: "absolute",
          width: 0,
          height: 0,
          opacity: 0,
          pointerEvents: "none",
        }}
      />
    </Box>
  );
}

// FieldError (inlined from FieldError(3).tsx)
interface FieldErrorProps {
  message?: string;
}

export function FieldError({ message }: FieldErrorProps) {
  if (!message) return null;

  return (
    <Typography
      component="p"
      variant="inherit"
      sx={{
        m: 0,
        pt: "4px",
        fontSize: CRS_FONT_SIZE.helper,
        lineHeight: "1rem",
        color: "#d32f2f",
      }}
    >
      {message}
    </Typography>
  );
}

// SectionHeader (inlined from SectionHeader(2).tsx)
interface SectionHeaderProps {
  image: string;
  title: string;
  subtitle?: string;
  mandatory?: boolean;
  rightContent?: ReactNode;
}

export function SectionHeader({
  image,
  title,
  subtitle,
  mandatory = false,
  rightContent,
}: SectionHeaderProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
        bgcolor: "#fff",
        pb: 1,
        "@media (min-width:640px)": {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center" }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 32,
            height: 32,
            flexShrink: 0,
            borderRadius: "6px",
          }}
        >
          <Box
            component="img"
            src={image}
            alt=""
            aria-hidden="true"
            sx={{ width: 24, height: 24, objectFit: "contain" }}
          />
        </Box>

        <Box>
          <Typography
            component="h2"
            variant="inherit"
            sx={{
              m: 0,
              fontSize: CRS_FONT_SIZE.pageTitle,
              lineHeight: 1.5,
              fontWeight: CRS_FONT_WEIGHT.bold,
              color: "#0f172a",
            }}
          >
            {title}
          </Typography>

          {subtitle && (
            <Typography
              component="p"
              variant="inherit"
              sx={{
                mt: 0.5,
                mb: 0,
                fontSize: CRS_FONT_SIZE.body,
                lineHeight: "20px",
                color: "#566575",
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        {mandatory && (
          <Typography
            component="div"
            variant="inherit"
            sx={{
              borderRadius: "9999px",
              bgcolor: "#fdecec",
              px: 2,
              py: 1,
              fontSize: CRS_FONT_SIZE.helper,
              lineHeight: "16px",
              fontWeight: CRS_FONT_WEIGHT.medium,
              color: "#c62828",
            }}
          >
            * Mandatory field
          </Typography>
        )}

        {rightContent}
      </Box>
    </Box>
  );
}

// SubsectionCard (inlined from SubsectionCard(2).tsx)
interface SubsectionCardProps {
  title?: string;
  children: ReactNode;
  className?: string;
  sx?: SxProps<Theme>;
}

export function SubsectionCard({
  title,
  children,
  className = "",
  sx,
}: SubsectionCardProps) {
  return (
    <Paper
      component="section"
      variant="outlined"
      className={className}
      sx={[
        {
          border: "1px solid #cfd6df",
          borderRadius: "8px",
          bgcolor: "#fff",
          p: "20px",
          boxShadow: "none",
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {title && (
        <Box
          sx={{
            mb: "16px",
            pb: "12px",
            borderBottom: "1px solid #d9dee5",
          }}
        >
          <Typography
            component="h3"
            sx={{
              m: 0,
              fontFamily: "inherit",
              fontSize: CRS_FONT_SIZE.body,
              lineHeight: "20px",
              fontWeight: CRS_FONT_WEIGHT.bold,
              letterSpacing: "0.025em",
              textTransform: "uppercase",
              color: "#1f2937",
            }}
          >
            {title}
          </Typography>
        </Box>
      )}

      {children}
    </Paper>
  );
}

// ToggleSwitch (inlined from ToggleSwitch(3).tsx)
interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel: string;
  disabled?: boolean;
}

export function ToggleSwitch({
  checked,
  onChange,
  ariaLabel,
  disabled = false,
}: ToggleSwitchProps) {
  return (
    <Switch
      checked={checked}
      onChange={(_, value) => onChange(value)}
      disabled={disabled}
      disableRipple
      slotProps={{ input: { "aria-label": ariaLabel } }}
      sx={{
        width: 44,
        height: 24,
        p: 0,
        flexShrink: 0,
        opacity: disabled ? 0.5 : 1,

        "& .MuiSwitch-switchBase": {
          p: "2px",

          "&.Mui-checked": {
            transform: "translateX(20px)",
            color: "#fff",

            "& + .MuiSwitch-track": {
              bgcolor: "#0566c7",
              opacity: 1,
            },
          },

          "&.Mui-focusVisible + .MuiSwitch-track": {
            boxShadow: "0 0 0 2px rgba(5, 102, 199, 0.3)",
          },

          "&.Mui-disabled": {
            cursor: "not-allowed",
          },

          "&.Mui-disabled + .MuiSwitch-track": {
            opacity: 1,
          },
        },

        "& .MuiSwitch-thumb": {
          width: 20,
          height: 20,
          bgcolor: "#fff",
          boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
        },

        "& .MuiSwitch-track": {
          borderRadius: 12,
          bgcolor: "#c5cad4",
          opacity: 1,
          transition: "background-color 150ms ease",
        },
      }}
    />
  );
}

// YesNoField (inlined from YesNoField(3).tsx)
interface YesNoFieldProps {
  name: string;
  label: string;
  value: YesNo;
  onChange: (value: YesNo) => void;
  disabled?: boolean;
  number?: number;
  compact?: boolean;
  required?: boolean;
  inline?: boolean;
}

export function YesNoField({
  name,
  label,
  value,
  onChange,
  disabled = false,
  number,
  compact = false,
  required = false,
  inline = false,
}: YesNoFieldProps) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: inline ? "flex-start" : "space-between",
        gap: inline ? 5 : 2,
        ml: inline ? 5 : 0,
        minHeight: compact ? 40 : 48,
      }}
    >
      {(label || number !== undefined) && (
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}
        >
          {number !== undefined && (
            <Typography
              component="span"
              sx={{
                fontSize: CRS_FONT_SIZE.body,
                lineHeight: "20px",
                fontFamily: "inherit",
                letterSpacing: "inherit",
                color: "#566575",
              }}
            >
              {number}.
            </Typography>
          )}

          {label && (
            <Typography
              component="span"
              sx={{
                fontSize: CRS_FONT_SIZE.body,
                lineHeight: "20px",
                fontWeight: CRS_FONT_WEIGHT.medium,
                fontFamily: "inherit",
                letterSpacing: "inherit",
                color: "#1f2937",
              }}
            >
              {label}
              {required && (
                <Box component="span" sx={{ ml: 0.5, color: "#dc2626" }}>
                  *
                </Box>
              )}
            </Typography>
          )}
        </Box>
      )}

      <ToggleButtonGroup
        exclusive
        size="small"
        value={value}
        disabled={disabled}
        aria-label={label || name}
        onChange={(_, nextValue: YesNo | null) => {
          if (nextValue) onChange(nextValue);
        }}
        sx={{
          flexShrink: 0,
          gap: "10px",

          "& .MuiToggleButton-root": {
            minWidth: 52,
            height: 32,
            border: "1px solid #d7dce3",
            borderRadius: "2px !important",
            px: 1.5,
            py: 0,
            textTransform: "none",
            fontSize: CRS_FONT_SIZE.small,
            fontWeight: CRS_FONT_WEIGHT.medium,
            color: "#9ca3af",
            bgcolor: "#f3f4f6",

            "&:hover": {
              color: "#9ca3af",
              bgcolor: "#f3f4f6",
              borderColor: "#d7dce3",
            },

            "&.Mui-selected, &.Mui-selected:hover": {
              bgcolor: "#0b63c7",
              color: "#ffffff",
              borderColor: "#0b63c7",
              fontWeight: CRS_FONT_WEIGHT.semibold,
            },
          },
        }}
      >
        <ToggleButton value="yes">Yes</ToggleButton>
        <ToggleButton value="no">No</ToggleButton>
      </ToggleButtonGroup>
    </Box>
  );
}

// ----- Form state and validation -----
interface CRSFormContextValue {
  formData: CRSFormData;
  setFormData: Dispatch<SetStateAction<CRSFormData>>;
  validationErrors: CRSValidationErrors;
  submitAttempted: boolean;
  setSubmitAttempted: Dispatch<SetStateAction<boolean>>;
  submissionErrors: CRSSubmissionErrors;
  isValid: boolean;
  updateClinicalInformation: (value: CRSClinicalInformation) => void;
  updateMaternalHistory: (value: CRSMaternalHistory) => void;
  resetForm: () => void;
}

const CRSFormContext = createContext<CRSFormContextValue | undefined>(
  undefined,
);

interface CRSFormProviderProps {
  children: ReactNode;
}

export function CRSFormProvider({ children }: CRSFormProviderProps) {
  const [formData, setFormData] = useState<CRSFormData>(initialCRSFormData);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const updateSection = <K extends keyof CRSFormData>(
    key: K,
    value: CRSFormData[K],
  ) => setFormData((previous) => ({ ...previous, [key]: value }));

  const updateClinicalInformation = (value: CRSClinicalInformation) =>
    setFormData((previous) => {
      const candidate: CRSFormData = {
        ...previous,
        clinicalInformation: value,
      };
      const visible = getCRSScreeningState(candidate).showGroupB;
      return {
        ...previous,
        clinicalInformation: {
          ...value,
          groupB: visible
            ? value.groupB
            : { ...initialCRSFormData.clinicalInformation.groupB },
        },
      };
    });
  const updateMaternalHistory = (value: CRSMaternalHistory) =>
    updateSection("maternalHistory", value);

  const resetForm = () => {
    setFormData(initialCRSFormData);
    setSubmitAttempted(false);
  };

  const validation = validateCRSForm(formData);
  const submissionErrors = getCRSSubmissionErrors(formData, validation.errors);

  return (
    <CRSFormContext.Provider
      value={{
        formData,
        setFormData,

        validationErrors: submitAttempted
          ? validation.errors
          : createEmptyErrors(),
        submitAttempted,
        setSubmitAttempted,
        submissionErrors,

        isValid:
          validation.isValid && Object.keys(submissionErrors).length === 0,

        updateClinicalInformation,
        updateMaternalHistory,

        resetForm,
      }}
    >
      {children}
    </CRSFormContext.Provider>
  );
}

export function useCRSForm() {
  const context = useContext(CRSFormContext);

  if (!context) {
    throw new Error("useCRSForm must be used inside CRSFormProvider");
  }

  return context;
}

// ----- Clinical, maternal, and vaccination sections -----
// Clinical Information
const clinicalCardSx = {
  p: { xs: 2, sm: 2 },
  border: "1px solid #cfd4de",
  borderRadius: "6px",
  bgcolor: "#fff",
  boxShadow: "none",
} as const;

const clinicalSectionSx = {
  p: { xs: 2, sm: 2.5 },
  border: "1px solid #b8c2d0",
  borderRadius: "6px",
  bgcolor: "#fff",
  boxShadow: "none",
  minWidth: 0,
} as const;

const threeColumnSx = {
  display: "grid",
  gap: 2,
  gridTemplateColumns: "minmax(0, 1fr)",
  "@media (min-width:768px)": {
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  },
  "@media (min-width:1280px)": {
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  },
} as const;

const choiceSx = {
  gap: "8px",
  flexShrink: 0,
  "& .MuiToggleButton-root": {
    minWidth: 48,
    height: 34,
    px: 1.25,
    py: 0,
    border: "1px solid #e5e7eb !important",
    borderRadius: "4px !important",
    bgcolor: "#fff",
    color: "#94a3b8",
    textTransform: "none",
    fontSize: CRS_FONT_SIZE.body,
    fontWeight: CRS_FONT_WEIGHT.medium,
    "&:hover": { bgcolor: "#f8fafc" },
    "&.Mui-selected, &.Mui-selected:hover": {
      bgcolor: "#e8f1ff",
      color: "#005bbb",
      borderColor: "#2563eb !important",
    },
  },
} as const;

const cardTitleSx = {
  fontSize: CRS_FONT_SIZE.cardTitle,
  fontWeight: CRS_FONT_WEIGHT.semibold,
  color: "#0f172a",
} as const;
const conditionalSx = { mt: 2, pt: 2, borderTop: "1px solid #d8dde6" } as const;

const groupAQuestions = [
  { key: "cataract", label: "Cataract" },
  { key: "congenitalGlaucoma", label: "Congenital Glaucoma" },
  { key: "pigmentaryRetinopathy", label: "Pigmentary Retinopathy" },
  { key: "hearingImpairment", label: "Hearing Impairment" },
] as const;

const innerSectionTitleSx = {
  fontSize: CRS_FONT_SIZE.small,
  fontWeight: CRS_FONT_WEIGHT.bold,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: "#374151",
} as const;

function SectionCard({
  title,
  children,
  clinical = false,
  icon,
}: {
  title: string;
  children: ReactNode;
  clinical?: boolean;
  icon?: ReactNode;
}) {
  return (
    <Paper
      component="section"
      variant="outlined"
      sx={clinical ? clinicalSectionSx : maternalSectionSx}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
        {icon && (
          <Box sx={{ display: "flex", alignItems: "center", color: "#0b63c7" }}>
            {icon}
          </Box>
        )}
        <Typography component="h3" sx={innerSectionTitleSx}>
          {title}
        </Typography>
      </Box>
      {children}
    </Paper>
  );
}

function YesNoButtons({
  label,
  value,
  onChange,
}: {
  label: string;
  value: YesNo;
  onChange: (value: YesNo) => void;
}) {
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={value}
      aria-label={label}
      onChange={(_, nextValue: YesNo | null) => {
        if (nextValue !== null) onChange(nextValue);
      }}
      sx={choiceSx}
    >
      <ToggleButton value="yes">Yes</ToggleButton>
      <ToggleButton value="no">No</ToggleButton>
    </ToggleButtonGroup>
  );
}

const questionRowSx = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 1.5,
} as const;

function QuestionCard({
  label,
  number,
  value,
  onChange,
  children,
  maternal = false,
  fieldId,
}: {
  label: string;
  number?: number;
  value: YesNo;
  onChange: (value: YesNo) => void;
  children?: ReactNode;
  maternal?: boolean;
  fieldId?: string;
}) {
  const { submitAttempted, submissionErrors } = useCRSForm();
  const warning =
    submitAttempted && fieldId ? submissionErrors[fieldId] : undefined;

  return (
    <Paper
      data-crs-invalid={warning ? "true" : undefined}
      tabIndex={warning ? -1 : undefined}
      component="article"
      variant="outlined"
      sx={[
        maternal ? maternalCardSx : { ...clinicalCardSx, minWidth: 0 },
        ...(warning ? [invalidCardSx] : []),
      ]}
    >
      <Box sx={questionRowSx}>
        <FormLabel
          component="span"
          required={!maternal}
          error={Boolean(warning)}
          sx={{
            ...requiredLabelSx,
            flex: 1,
            minWidth: 0,
            ...(maternal ? cardTitleSx : { fontSize: CRS_FONT_SIZE.helper }),
          }}
        >
          {!maternal && number !== undefined && `${number}. `}
          {label}
        </FormLabel>
        {maternal ? (
          <ToggleSwitch
            checked={value === "yes"}
            onChange={(checked) => onChange(checked ? "yes" : "no")}
            ariaLabel={label}
          />
        ) : (
          <YesNoButtons label={label} value={value} onChange={onChange} />
        )}
      </Box>
      {children && <Box sx={conditionalSx}>{children}</Box>}
      <FieldError message={warning} />
    </Paper>
  );
}

function ClinicalInformationSection() {
  const {
    formData,
    validationErrors,
    updateClinicalInformation,
    submitAttempted,
    submissionErrors,
  } = useCRSForm();
  const clinicalInformation = formData.clinicalInformation;
  const screening = getCRSScreeningState(formData);
  const { groupA, groupB, birthDetails } = clinicalInformation;
  const {
    groupA: groupAErrors,
    groupB: groupBErrors,
    birthDetails: birthErrors,
  } = validationErrors.clinicalInformation;

  const updateSection = <K extends "groupA" | "groupB" | "birthDetails">(
    section: K,
    changes: Partial<CRSClinicalInformation[K]>,
  ) =>
    updateClinicalInformation({
      ...clinicalInformation,
      [section]: { ...clinicalInformation[section], ...changes },
    });

  const handleCongenitalHeartDiseaseChange = (value: YesNo) =>
    updateSection("groupA", {
      congenitalHeartDisease: value,
      ...(value === "no" && {
        congenitalHeartDiseaseTypes: {
          pda: false,
          vsd: false,
          cchd: false,
          ps: false,
          others: false,
          othersSpecify: "",
        },
      }),
    });

  const handleHeartDiseaseTypeChange = (
    key: "pda" | "vsd" | "cchd" | "ps" | "others",
    checked: boolean,
  ) =>
    updateSection("groupA", {
      congenitalHeartDiseaseTypes: {
        ...groupA.congenitalHeartDiseaseTypes,
        [key]: checked,
        ...(key === "others" && !checked ? { othersSpecify: "" } : {}),
      },
    });

  const handleOtherAbnormalitiesChange = (value: YesNo) =>
    updateSection("groupB", {
      otherAbnormalities: value,
      otherAbnormalitiesDescription:
        value === "yes" ? groupB.otherAbnormalitiesDescription : "",
    });

  const handleChildStatusChange = (checked: boolean) =>
    updateSection("birthDetails", {
      isChildDead: checked ? "yes" : "no",
      dateOfDeath: checked ? birthDetails.dateOfDeath : "",
    });

  return (
    <Box
      component="section"
      sx={{ bgcolor: "#fff", border: "1px solid #cfd4de" }}
    >
      <Box
        component="header"
        sx={{
          px: { xs: 2, md: 3 },
          py: 1,
          borderBottom: "1px solid #cfd4de",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
          <MedicalInformationOutlinedIcon
            sx={{ color: "#0b63c7", fontSize: 24 }}
          />
          <Typography
            component="h2"
            sx={{
              fontSize: {
                xs: CRS_FONT_SIZE.cardTitle,
                md: CRS_FONT_SIZE.sectionTitle,
              },
              fontWeight: CRS_FONT_WEIGHT.semibold,
              color: "#0f172a",
            }}
          >
            Clinical Information
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          p: { xs: 2, md: 3 },
          display: "flex",
          flexDirection: "column",
          gap: 3,
        }}
      >
        <Box
          sx={{
            display: "grid",
            gap: 3,
            gridTemplateColumns: "minmax(0, 1fr)",
            alignItems: "start",
            ...(screening.showGroupB && {
              "@media (min-width:1024px)": {
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              },
            }),
          }}
        >
          <SectionCard clinical title="Group (a)">
            <QuestionCard
              number={1}
              fieldId="groupA.congenitalHeartDisease"
              label="Congenital Heart Disease"
              value={groupA.congenitalHeartDisease}
              onChange={handleCongenitalHeartDiseaseChange}
            >
              {groupA.congenitalHeartDisease === "yes" && (
                <Box
                  data-crs-invalid={
                    submitAttempted &&
                    submissionErrors["groupA.congenitalHeartDiseaseTypes"]
                      ? "true"
                      : undefined
                  }
                  tabIndex={-1}
                  sx={
                    submitAttempted &&
                    submissionErrors["groupA.congenitalHeartDiseaseTypes"]
                      ? {
                          border: "2px solid #d32f2f",
                          borderRadius: "6px",
                          p: 1,
                        }
                      : undefined
                  }
                >
                  <FormLabel
                    component="span"
                    required
                    sx={{
                      ...requiredLabelSx,
                      mb: 1.5,
                      fontSize: CRS_FONT_SIZE.helper,
                      color: "#566575",
                    }}
                  >
                    Tick all that apply.
                  </FormLabel>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                      columnGap: 2,
                      rowGap: 1,
                      "@media (min-width:640px)": {
                        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                      },
                    }}
                  >
                    {congenitalHeartDiseaseOptions
                      .filter((option) => option.key !== "others")
                      .map((option) => (
                        <CheckboxField
                          key={option.key}
                          label={option.label}
                          checked={
                            groupA.congenitalHeartDiseaseTypes[option.key]
                          }
                          onChange={(checked) =>
                            handleHeartDiseaseTypeChange(option.key, checked)
                          }
                        />
                      ))}
                  </Box>
                  <Box
                    sx={{
                      display: "grid",
                      gap: 1.5,
                      mt: 1.5,
                      "@media (min-width:640px)": {
                        gridTemplateColumns: "auto minmax(0, 1fr)",
                        alignItems: "start",
                      },
                    }}
                  >
                    <Box sx={{ pt: 0.5 }}>
                      <CheckboxField
                        label="Others"
                        checked={groupA.congenitalHeartDiseaseTypes.others}
                        onChange={(checked) =>
                          handleHeartDiseaseTypeChange("others", checked)
                        }
                      />
                    </Box>
                    <Box
                      data-crs-invalid={
                        submitAttempted &&
                        submissionErrors["groupA.othersSpecify"]
                          ? "true"
                          : undefined
                      }
                      tabIndex={-1}
                      sx={{ minWidth: 0 }}
                    >
                      <TextField
                        fullWidth
                        size="small"
                        label="Specify other heart disease"
                        required={groupA.congenitalHeartDiseaseTypes.others}
                        placeholder="Specify others"
                        value={groupA.congenitalHeartDiseaseTypes.othersSpecify}
                        disabled={!groupA.congenitalHeartDiseaseTypes.others}
                        error={Boolean(groupAErrors.othersSpecify)}
                        onChange={(event) =>
                          updateSection("groupA", {
                            congenitalHeartDiseaseTypes: {
                              ...groupA.congenitalHeartDiseaseTypes,
                              othersSpecify: event.target.value,
                            },
                          })
                        }
                        sx={whiteTextFieldSx}
                      />
                      <FieldError message={groupAErrors.othersSpecify} />
                    </Box>
                  </Box>
                  <FieldError
                    message={
                      submitAttempted
                        ? submissionErrors["groupA.congenitalHeartDiseaseTypes"]
                        : undefined
                    }
                  />
                </Box>
              )}
            </QuestionCard>

            <Box sx={{ ...threeColumnSx, mt: 2 }}>
              {groupAQuestions.map(({ key, label }, index) => (
                <QuestionCard
                  key={key}
                  number={index + 2}
                  fieldId={`groupA.${key}`}
                  label={label}
                  value={groupA[key]}
                  onChange={(value) =>
                    updateSection("groupA", { [key]: value })
                  }
                />
              ))}
            </Box>
          </SectionCard>

          {screening.showGroupB && (
            <SectionCard clinical title="Group (b)">
              <Box sx={threeColumnSx}>
                {groupBOptions.map((option, index) => (
                  <QuestionCard
                    key={option.key}
                    number={index + 1}
                    fieldId={`groupB.${option.key}`}
                    label={option.label}
                    value={groupB[option.key]}
                    onChange={(value) =>
                      option.key === "otherAbnormalities"
                        ? handleOtherAbnormalitiesChange(value)
                        : updateSection("groupB", { [option.key]: value })
                    }
                  />
                ))}
              </Box>
              {groupB.otherAbnormalities === "yes" && (
                <Box
                  data-crs-invalid={
                    submitAttempted &&
                    submissionErrors["groupB.otherAbnormalitiesDescription"]
                      ? "true"
                      : undefined
                  }
                  tabIndex={-1}
                  sx={{ mt: 2 }}
                >
                  <TextField
                    fullWidth
                    size="small"
                    multiline
                    minRows={2}
                    label="Describe the abnormality"
                    required
                    placeholder="Describe the abnormality"
                    value={groupB.otherAbnormalitiesDescription}
                    error={Boolean(groupBErrors.otherAbnormalitiesDescription)}
                    helperText={groupBErrors.otherAbnormalitiesDescription}
                    onChange={(event) =>
                      updateSection("groupB", {
                        otherAbnormalitiesDescription: event.target.value,
                      })
                    }
                    sx={whiteTextFieldSx}
                  />
                </Box>
              )}
            </SectionCard>
          )}
        </Box>

        {!screening.notConfirmed && (
          <Box sx={{ maxWidth: "740px", width: "100%" }}>
            <SectionCard clinical title="Birth Details">
              <Box
                sx={{
                  display: "grid",
                  gap: 2.5,
                  maxWidth: "700px",
                  alignItems: "start",
                  width: "100%",
                  gridTemplateColumns: "minmax(0, 1fr)",
                  "@media (min-width:768px)": {
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  },
                }}
              >
                <Paper
                  component="article"
                  variant="outlined"
                  data-crs-invalid={
                    submitAttempted &&
                    submissionErrors["birthDetails.birthWeight"]
                      ? "true"
                      : undefined
                  }
                  tabIndex={-1}
                  sx={[
                    clinicalCardSx,
                    ...(submitAttempted &&
                    submissionErrors["birthDetails.birthWeight"]
                      ? [invalidCardSx]
                      : []),
                  ]}
                >
                  <FormLabel
                    required
                    component="span"
                    sx={{ ...requiredLabelSx, mb: 2 }}
                  >
                    Birth Weight
                  </FormLabel>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                      gap: 1,
                    }}
                  >
                    <Box
                      sx={{
                        width: 150,
                      }}
                    >
                      <TextField
                        required
                        size="small"
                        type="number"
                        // label="Birth Weight"
                        value={birthDetails.birthWeight}
                        error={Boolean(birthErrors.birthWeight)}
                        onChange={(event) =>
                          updateSection("birthDetails", {
                            birthWeight: event.target.value,
                          })
                        }
                        sx={{
                          width: 150,
                          "& .MuiOutlinedInput-root": { bgcolor: "#fff" },
                        }}
                      />
                      <FieldError message={birthErrors.birthWeight} />
                    </Box>
                    <ToggleButtonGroup
                      exclusive
                      size="small"
                      value={birthDetails.birthWeightUnit}
                      aria-label="Birth weight unit"
                      onChange={(_, nextValue: "kg" | "lb" | null) => {
                        if (nextValue === "kg" || nextValue === "lb") {
                          updateSection("birthDetails", {
                            birthWeightUnit: nextValue,
                          });
                        }
                      }}
                      sx={[
                        choiceSx,
                        { "& .MuiToggleButton-root": { height: 40 } },
                      ]}
                    >
                      <ToggleButton value="kg">KG</ToggleButton>
                      <ToggleButton value="lb">LB</ToggleButton>
                    </ToggleButtonGroup>
                  </Box>
                </Paper>

                <Paper
                  component="article"
                  variant="outlined"
                  sx={clinicalCardSx}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <FormLabel component="span" sx={requiredLabelSx}>
                      Is the child dead?
                    </FormLabel>
                    <ToggleSwitch
                      checked={birthDetails.isChildDead === "yes"}
                      onChange={handleChildStatusChange}
                      ariaLabel="Is the child dead?"
                    />
                  </Box>
                  {birthDetails.isChildDead === "yes" && (
                    <Box
                      data-crs-invalid={
                        submitAttempted &&
                        submissionErrors["birthDetails.dateOfDeath"]
                          ? "true"
                          : undefined
                      }
                      tabIndex={-1}
                      sx={{
                        ...conditionalSx,
                      }}
                    >
                      <DateField
                        label="Date of Death"
                        value={birthDetails.dateOfDeath}
                        error={
                          submitAttempted &&
                          Boolean(submissionErrors["birthDetails.dateOfDeath"])
                        }
                        required
                        onChange={(value) =>
                          updateSection("birthDetails", { dateOfDeath: value })
                        }
                      />
                      <FieldError message={birthErrors.dateOfDeath} />
                    </Box>
                  )}
                </Paper>
              </Box>
            </SectionCard>
          </Box>
        )}
      </Box>
    </Box>
  );
}

// Maternal History
const maternalSectionSx = {
  ...clinicalSectionSx,
  p: { xs: 2, sm: 2 },
  borderRadius: "12px",
} as const;

const maternalCardSx = {
  ...clinicalCardSx,
  p: { xs: 2, sm: 2.5 },
  minWidth: 0,
} as const;

const monthInputSx = {
  "& .MuiOutlinedInput-root": { bgcolor: "#fff" },
} as const;

const basicGridSx = {
  display: "grid",
  gap: 2,
  gridTemplateColumns: "minmax(0, 1fr)",
  "@media (min-width:768px)": {
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  },
} as const;

const exposureGridSx = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: 2,
  alignItems: "start",
  "@media (min-width:1024px)": {
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  },
} as const;

const numberFields = [
  { key: "motherAge", label: "Mother's age", min: 1 },
  {
    key: "previousPregnancies",
    label: "No of Previous pregnancies",
    min: 0,
    max: 12,
  },
] as const;

const exposureQuestions = [
  {
    key: "maternalRashIllness",
    monthKey: "maternalRashPregnancyMonth",
    label: "Maculopapular rash illness with fever",
  },
  {
    key: "exposedToRashIllness",
    monthKey: "exposurePregnancyMonth",
    label:
      "Exposed during pregnancy to any person with maculopapular rash illness with fever",
  },
] as const;

function MaternalHistorySection() {
  const {
    formData,
    validationErrors,
    updateMaternalHistory,
    submitAttempted,
    submissionErrors,
  } = useCRSForm();
  const maternalHistory = formData.maternalHistory;
  const { basicInformation, exposureDuringPregnancy: exposure } =
    maternalHistory;
  const {
    basicInformation: basicErrors,
    exposureDuringPregnancy: exposureErrors,
  } = validationErrors.maternalHistory;

  const updateBasic = (changes: Partial<CRSBasicMaternalInformation>) =>
    updateMaternalHistory({
      ...maternalHistory,
      basicInformation: { ...basicInformation, ...changes },
    });

  const updateExposure = (changes: Partial<CRSExposureDuringPregnancy>) =>
    updateMaternalHistory({
      ...maternalHistory,
      exposureDuringPregnancy: { ...exposure, ...changes },
    });

  const handleExposureChange = (
    question: (typeof exposureQuestions)[number],
    value: YesNo,
  ) =>
    updateExposure({
      [question.key]: value,
      [question.monthKey]: value === "yes" ? exposure[question.monthKey] : "",
      ...(question.key === "maternalRashIllness" && {
        rubellaLaboratoryConfirmed:
          value === "yes" ? exposure.rubellaLaboratoryConfirmed : null,
      }),
    });

  return (
    <Box
      component="section"
      sx={{
        bgcolor: "#fff",
        border: "1px solid #cfd4de",
      }}
    >
      <Box
        component="header"
        sx={{ px: { xs: 2, md: 3 }, py: 1, borderBottom: "1px solid #cfd4de" }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
          <PregnantWomanOutlinedIcon sx={{ color: "#0b63c7", fontSize: 24 }} />
          <Typography
            component="h2"
            sx={{
              fontSize: {
                xs: CRS_FONT_SIZE.cardTitle,
                md: CRS_FONT_SIZE.sectionTitle,
              },
              fontWeight: CRS_FONT_WEIGHT.bold,
              color: "#0f172a",
            }}
          >
            Maternal History
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          p: { xs: 2, md: 3 },
          display: "flex",
          flexDirection: "column",
          gap: 3,
        }}
      >
        <SectionCard
          title="Basic maternal information"
          icon={<FamilyRestroomOutlinedIcon fontSize="small" />}
        >
          <Box sx={basicGridSx}>
            {numberFields.map((field) => (
              <Paper
                key={field.key}
                component="article"
                variant="outlined"
                data-crs-invalid={
                  submitAttempted && submissionErrors[`maternal.${field.key}`]
                    ? "true"
                    : undefined
                }
                tabIndex={-1}
                sx={[
                  maternalCardSx,
                  ...(submitAttempted &&
                  submissionErrors[`maternal.${field.key}`]
                    ? [invalidCardSx]
                    : []),
                ]}
              >
                <FormLabel
                  required
                  component="span"
                  sx={{ ...requiredLabelSx, ...cardTitleSx, mb: 2 }}
                >
                  {field.label}
                </FormLabel>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  required
                  slotProps={{
                    htmlInput: {
                      min: field.min,
                      max: "max" in field ? field.max : undefined,
                      step: 1,
                      "aria-label": field.label,
                    },
                  }}
                  value={basicInformation[field.key]}
                  error={Boolean(basicErrors[field.key])}
                  helperText={basicErrors[field.key]}
                  onChange={(event) =>
                    updateBasic({ [field.key]: event.target.value })
                  }
                  sx={whiteTextFieldSx}
                />
              </Paper>
            ))}
          </Box>
          <Box sx={{ mt: 2 }}>
            <SharedVaccinationPlaceholder scope="maternal" />
          </Box>
        </SectionCard>

        <SectionCard title="Exposure during pregnancy">
          <Box sx={exposureGridSx}>
            {exposureQuestions.map((question) => {
              const isYes = exposure[question.key] === "yes";

              return (
                <QuestionCard
                  maternal
                  key={question.key}
                  fieldId={`maternal.${question.key}`}
                  label={question.label}
                  value={exposure[question.key]}
                  onChange={(value) => handleExposureChange(question, value)}
                >
                  {isYes && (
                    <Box
                      sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                    >
                      <Box
                        data-crs-invalid={
                          submitAttempted &&
                          submissionErrors[`maternal.${question.monthKey}`]
                            ? "true"
                            : undefined
                        }
                        tabIndex={-1}
                        sx={{ maxWidth: 260 }}
                      >
                        <FormLabel
                          required
                          component="span"
                          sx={{
                            ...requiredLabelSx,
                            mb: 1,
                            fontSize: CRS_FONT_SIZE.helper,
                          }}
                        >
                          Month during pregnancy
                        </FormLabel>
                        <TextField
                          fullWidth
                          required
                          size="small"
                          type="number"
                          value={exposure[question.monthKey]}
                          error={Boolean(exposureErrors[question.monthKey])}
                          onChange={(event) =>
                            updateExposure({
                              [question.monthKey]: event.target.value,
                            })
                          }
                          slotProps={{
                            htmlInput: {
                              min: 0,
                              max: 10,
                              step: 1,
                              "aria-label": "Month during pregnancy",
                            },
                          }}
                          sx={monthInputSx}
                        />
                        <FieldError
                          message={exposureErrors[question.monthKey]}
                        />
                      </Box>

                      {question.key === "maternalRashIllness" && (
                        <Box
                          data-crs-invalid={
                            submitAttempted &&
                            submissionErrors[
                              "maternal.rubellaLaboratoryConfirmed"
                            ]
                              ? "true"
                              : undefined
                          }
                          tabIndex={-1}
                          sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 1.5,
                            pt: 2,
                            borderTop: "1px solid #d8dde6",
                            ...(submitAttempted &&
                            submissionErrors[
                              "maternal.rubellaLaboratoryConfirmed"
                            ]
                              ? {
                                  border: "2px solid #d32f2f",
                                  borderRadius: "6px",
                                  p: 1,
                                }
                              : {}),
                          }}
                        >
                          <FormLabel
                            required
                            component="span"
                            sx={{ ...requiredLabelSx, color: "#2c3b4b" }}
                          >
                            Was rubella laboratory confirmed?
                          </FormLabel>
                          <Box>
                            <YesNoButtons
                              label="Was rubella laboratory confirmed?"
                              value={exposure.rubellaLaboratoryConfirmed}
                              onChange={(value) =>
                                updateExposure({
                                  rubellaLaboratoryConfirmed: value,
                                })
                              }
                            />
                            <FieldError
                              message={
                                submitAttempted
                                  ? submissionErrors[
                                      "maternal.rubellaLaboratoryConfirmed"
                                    ]
                                  : undefined
                              }
                            />
                          </Box>
                        </Box>
                      )}
                    </Box>
                  )}
                </QuestionCard>
              );
            })}
          </Box>
        </SectionCard>
      </Box>
    </Box>
  );
}

// Shared vaccination components are owned by the Measles / Facility Portal developers.
// A placeholder is intentional: do not create or validate duplicate fields here.
function SharedVaccinationPlaceholder({
  scope,
}: {
  scope: "maternal" | "case";
}) {
  const isCase = scope === "case";
  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2, sm: 2.5 },
        bgcolor: "#f8fafc",
        border: "1px dashed #9fb2c9",
        borderRadius: "8px",
        boxShadow: "none",
      }}
    >
      <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
        <VaccinesOutlinedIcon
          sx={{ color: "#0b63c7", mt: 0.25, flexShrink: 0 }}
        />
        <Box>
          <Typography
            sx={{
              fontSize: CRS_FONT_SIZE.body,
              fontWeight: CRS_FONT_WEIGHT.semibold,
              color: "#1f2937",
              mb: 0.75,
            }}
          >
            {isCase
              ? "Case vaccination history — shared component"
              : "Mother's vaccination history — shared component"}
          </Typography>
          <Typography
            sx={{
              fontSize: CRS_FONT_SIZE.body,
              lineHeight: 1.6,
              color: "#4b5563",
            }}
          >
            {isCase
              ? 'Vaccination history component from Measles will be attached here. In CIF it says only "Vaccinated against rubella" so need to apply that accordingly.'
              : "The shared Vaccination History component from Measles will be attached here for the mother. Configure it for the maternal rubella-vaccination information required by CRS."}
          </Typography>
          <Typography
            sx={{ mt: 1, fontSize: CRS_FONT_SIZE.helper, color: "#64748b" }}
          >
            Integration placeholder only. No vaccination values are collected or
            validated here.
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}

function CaseVaccinationHistorySection() {
  return (
    <Box
      component="section"
      sx={{ bgcolor: "#fff", border: "1px solid #cfd4de" }}
    >
      <Box
        component="header"
        sx={{
          px: { xs: 2, md: 3 },
          py: 1,
          borderBottom: "1px solid #cfd4de",
          display: "flex",
          gap: 1.25,
          alignItems: "center",
        }}
      >
        <VaccinesOutlinedIcon sx={{ color: "#0b63c7", fontSize: 24 }} />
        <Typography
          component="h2"
          sx={{
            fontSize: {
              xs: CRS_FONT_SIZE.cardTitle,
              md: CRS_FONT_SIZE.sectionTitle,
            },
            fontWeight: CRS_FONT_WEIGHT.bold,
            color: "#0f172a",
          }}
        >
          Vaccination History of the Case
        </Typography>
      </Box>
      <Box sx={{ p: { xs: 2, md: 3 } }}>
        <SharedVaccinationPlaceholder scope="case" />
      </Box>
    </Box>
  );
}

// Main CRS form composition
const sections = [
  { id: "clinical", Component: ClinicalInformationSection },
  { id: "maternal", Component: MaternalHistorySection },
  { id: "vaccination", Component: CaseVaccinationHistorySection },
] as const;

const formSectionSx = {
  border: "1px solid #dbe3ec",
  borderRadius: "1px",
  bgcolor: "#fff",
  p: "20px",
  boxShadow: "none",
  "@media (min-width:640px)": { p: "24px" },
} as const;

function CRSInvestigationForm() {
  const { formData, submissionErrors, setSubmitAttempted } = useCRSForm();
  const formRef = useRef<HTMLDivElement>(null);
  const [submitCount, setSubmitCount] = useState(0);
  const screening = getCRSScreeningState(formData);

  useEffect(() => {
    if (submitCount === 0) return;
    const firstInvalid = formRef.current?.querySelector<HTMLElement>(
      '[data-crs-invalid="true"]',
    );
    firstInvalid?.scrollIntoView({ behavior: "smooth", block: "center" });
    firstInvalid?.focus({ preventScroll: true });
  }, [submitCount]);

  const handleSubmit = () => {
    // Valid form: intentionally no operation, as requested.
    if (screening.notConfirmed || Object.keys(submissionErrors).length === 0)
      return;
    setSubmitAttempted(true);
    setSubmitCount((count) => count + 1);
  };

  return (
    <Stack
      ref={formRef}
      spacing={0}
      sx={{ p: "12px", "@media (min-width:640px)": { p: "16px" } }}
    >
      {sections
        .filter(({ id }) => id !== "vaccination" || !screening.notConfirmed)
        .map(({ id, Component }) => (
          <Paper
            key={id}
            component="section"
            variant="outlined"
            sx={formSectionSx}
          >
            <Component />
          </Paper>
        ))}
      {/* Screening outcome: directly above the Submit Now button. */}
      {screening.notConfirmed && (
        <Paper
          component="aside"
          role="status"
          aria-live="polite"
          variant="outlined"
          sx={{
            mt: 2.5,
            border: "1px solid #edc48a",
            borderRadius: "6px",
            bgcolor: "#fff9ed",
            p: { xs: 2, sm: 2.5 },
            display: "flex",
            alignItems: "flex-start",
            gap: 1.5,
          }}
        >
          <WarningAmberOutlinedIcon
            sx={{ color: "#9a6700", mt: 0.25, flexShrink: 0 }}
          />
          <Box>
            <Typography
              component="h3"
              sx={{
                fontSize: CRS_FONT_SIZE.cardTitle,
                fontWeight: CRS_FONT_WEIGHT.bold,
                color: "#754b00",
                mb: 0.5,
              }}
            >
              CRS screening criteria not met
            </Typography>
            <Typography
              sx={{
                fontSize: CRS_FONT_SIZE.body,
                color: "#694b19",
                lineHeight: 1.6,
              }}
            >
              {CRS_SCREENING_MESSAGE}
            </Typography>
          </Box>
        </Paper>
      )}
      <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2.5 }}>
        <Button
          variant="contained"
          type="button"
          onClick={handleSubmit}
          disabled={screening.notConfirmed}
          sx={{
            bgcolor: "#0b63c7",
            color: "#fff",
            fontWeight: CRS_FONT_WEIGHT.semibold,
            borderRadius: "6px",
            textTransform: "none",
            px: 3,
            py: 1.25,
            "&:hover": { bgcolor: "#0955a8" },
          }}
        >
          Submit Now
        </Button>
      </Box>
    </Stack>
  );
}

// ----- Demo page and development state panel -----
function CRSFormDebugOutput() {
  const { formData, isValid } = useCRSForm();
  const screening = getCRSScreeningState(formData);

  return (
    <Box
      component="details"
      sx={{ border: "1px solid #e2e8f0", bgcolor: "#fff" }}
    >
      <Box
        component="summary"
        sx={{
          cursor: "pointer",
          px: 2,
          py: 1.5,
          fontSize: CRS_FONT_SIZE.body,
          fontWeight: CRS_FONT_WEIGHT.medium,
          color: "#334155",
        }}
      >
        Development Form State
      </Box>
      <Box sx={{ borderTop: "1px solid #e2e8f0", p: 2 }}>
        <Typography
          sx={{
            mb: 1.5,
            fontSize: CRS_FONT_SIZE.helper,
            lineHeight: "16px",
            color: "#64748b",
          }}
        >
          Screening:{" "}
          {screening.notConfirmed
            ? "criteria not met"
            : screening.showGroupB
              ? "Group B indicated"
              : "Group B not indicated"}{" "}
          | Validation: {isValid ? "valid" : "invalid"}
        </Typography>
        <Box
          component="pre"
          sx={{
            m: 0,
            maxHeight: 450,
            overflow: "auto",
            bgcolor: "#020617",
            p: 2,
            fontSize: CRS_FONT_SIZE.helper,
            lineHeight: "20px",
            color: "#f1f5f9",
          }}
        >
          {JSON.stringify(formData, null, 2)}
        </Box>
      </Box>
    </Box>
  );
}

export default function CRSDemoPage() {
  return (
    <CRSFormProvider>
      <Box
        component="main"
        sx={{
          minHeight: "100vh",
          bgcolor: "#f4f7fb",
          px: "12px",
          py: "24px",
          "@media (min-width:640px)": { px: "20px" },
          "@media (min-width:1024px)": { px: "32px" },
        }}
      >
        <Box sx={{ maxWidth: 1180, mx: "auto" }}>
          <Box
            sx={{ mb: 2, bgcolor: "#1d355d", px: 2.5, py: 2, color: "#fff" }}
          >
            <Box
              sx={{
                display: "grid",
                gap: 1.5,
                "@media (min-width:768px)": {
                  gridTemplateColumns: "minmax(0, 1fr) 360px",
                  alignItems: "center",
                },
              }}
            >
              <Box>
                <Typography
                  component="h1"
                  sx={{
                    fontSize: CRS_FONT_SIZE.pageTitle,
                    lineHeight: "28px",
                    fontWeight: CRS_FONT_WEIGHT.semibold,
                    color: "inherit",
                  }}
                >
                  Disease Selection
                </Typography>
                <Typography
                  sx={{
                    mt: 0.5,
                    fontSize: CRS_FONT_SIZE.helper,
                    lineHeight: "16px",
                    color: "#dbeafe",
                  }}
                >
                  Select the specific surveillance target for clinical
                  branching.
                </Typography>
              </Box>

              <Select
                fullWidth
                size="small"
                value="crs"
                disabled
                aria-label="Selected disease"
                sx={{
                  height: 40,
                  borderRadius: "6px",
                  bgcolor: "#fff",
                  fontSize: CRS_FONT_SIZE.body,
                  fontWeight: CRS_FONT_WEIGHT.medium,
                  color: "#0f172a",
                  "& .MuiOutlinedInput-notchedOutline, &.Mui-disabled .MuiOutlinedInput-notchedOutline":
                    {
                      borderColor: "#bfdbfe",
                    },
                  "& .MuiSelect-select": { pl: 1.5, py: 1 },
                  "& .MuiSelect-select.Mui-disabled": {
                    WebkitTextFillColor: "#0f172a",
                  },
                }}
              >
                <MenuItem value="crs">
                  Congenital Rubella Syndrome (CRS)
                </MenuItem>
              </Select>
            </Box>
          </Box>

          <CRSInvestigationForm />
          <Box sx={{ mt: 2.5 }}>
            <CRSFormDebugOutput />
          </Box>
        </Box>
      </Box>
    </CRSFormProvider>
  );
}

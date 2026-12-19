import type { Issue } from "./profile";

/*
 * How to fix each kind of problem, in the tools Hozaifa teaches: Excel / Power Query and Python (pandas).
 * `col` is replaced with the column name in the pandas snippets.
 */

export type Fix = { powerQuery: string; pandas: string };

export const FIXES: Record<Issue["kind"], Fix> = {
  duplicate_rows: {
    powerQuery: "Home → Remove Rows → Remove Duplicates (select all columns first). In Excel: Data → Remove Duplicates.",
    pandas: "df = df.drop_duplicates()",
  },
  bad_rows: {
    powerQuery: "Open the file in a text editor and look for values with commas or line breaks that aren't wrapped in quotes. Re-export from the source with quoting on.",
    pandas: 'pd.read_csv(path, on_bad_lines="warn")  # lists the broken lines',
  },
  encoding: {
    powerQuery: "Data → From Text/CSV → set File Origin to 65001: Unicode (UTF-8). Or re-save the file as CSV UTF-8.",
    pandas: 'pd.read_csv(path, encoding="utf-8")  # or "cp1256" for older Arabic Windows files',
  },
  missing_tokens: {
    powerQuery: 'Select the column → Transform → Replace Values: replace "NA" (and the others listed) with null.',
    pandas: 'pd.read_csv(path, na_values=["NA", "N/A", "null", "-", "?"])',
  },
  missing: {
    powerQuery: "Decide per column: Transform → Fill Down for repeated labels, Replace Values for a default, or filter the rows out. Write down the choice.",
    pandas: 'df["col"].isna().sum()  # then fillna(...), dropna(subset=["col"]) or flag with a new column',
  },
  whitespace: {
    powerQuery: "Select the column → Transform → Format → Trim (and Clean for hidden characters). In Excel: =TRIM(A2).",
    pandas: 'df["col"] = df["col"].str.strip()',
  },
  case_variants: {
    powerQuery: "Transform → Format → Trim, then Capitalize Each Word (or UPPERCASE). Use Replace Values for spelling variants.",
    pandas: 'df["col"] = df["col"].str.strip().str.title()',
  },
  numbers_as_text: {
    powerQuery: 'Replace Values "," with nothing (and the currency sign), then Change Type → Decimal Number.',
    pandas: 'df["col"] = pd.to_numeric(df["col"].str.replace(r"[^0-9.\\-]", "", regex=True), errors="coerce")',
  },
  mixed_types: {
    powerQuery: "Change Type, then Home → Keep Rows → Keep Errors to see the values that don't fit. Fix them at the source or replace them.",
    pandas: 'bad = df[pd.to_numeric(df["col"], errors="coerce").isna() & df["col"].notna()]',
  },
  date_formats: {
    powerQuery: "Split the column by format, or use Change Type → Using Locale and pick the locale the dates were written in. Then check a few rows by hand.",
    pandas: 'df["col"] = pd.to_datetime(df["col"], format="mixed", dayfirst=True, errors="coerce")',
  },
  ambiguous_dates: {
    powerQuery: "Change Type → Using Locale: choose English (United Kingdom) for day-first or English (United States) for month-first.",
    pandas: 'df["col"] = pd.to_datetime(df["col"], format="%d/%m/%Y", errors="coerce")',
  },
  outliers: {
    powerQuery: "Sort the column and look at the extremes. Fix typos at the source; keep real extremes but mention them in the report.",
    pandas: 'df.nlargest(5, "col")  # look before you delete anything',
  },
  constant: {
    powerQuery: "Right-click the column header → Remove.",
    pandas: 'df = df.drop(columns=["col"])',
  },
  duplicate_header: {
    powerQuery: "Rename the columns in the source file so each name is unique, then load again.",
    pandas: "df.columns = [f\"{c}_{i}\" if list(df.columns).count(c) > 1 else c for i, c in enumerate(df.columns)]",
  },
  blank_header: {
    powerQuery: "Give the column a name in the first row of the file, or rename it after Use First Row as Headers.",
    pandas: 'df = df.rename(columns={"Unnamed: 0": "id"})',
  },
  header_spaces: {
    powerQuery: "Rename the column, or add a step: Table.TransformColumnNames(Source, Text.Trim).",
    pandas: "df.columns = df.columns.str.strip()",
  },
};

export function fixFor(issue: Issue): Fix {
  const f = FIXES[issue.kind];
  const col = issue.column ?? "col";
  return { powerQuery: f.powerQuery, pandas: f.pandas.replaceAll('"col"', JSON.stringify(col)) };
}

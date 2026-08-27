export const APP_VERSION = "0.0.1";

export type ChangelogSection =
  | "Added"
  | "Changed"
  | "Deprecated"
  | "Removed"
  | "Fixed"
  | "Security";

export interface ChangelogEntry {
  version: string;
  date: string;
  sections: { type: ChangelogSection; items: string[] }[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "0.0.1",
    date: "2026-08-27",
    sections: [
      {
        type: "Added",
        items: ["Init AthletiBase platform"],
      },
    ],
  },
];

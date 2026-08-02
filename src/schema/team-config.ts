import * as z from "zod";

// Fallback version, used when neither DART_SASS_VERSION nor a team
// configuration value is set. Shared with the UI surfaces so the version
// shown to the user is always the one the build handler would install.
export const DEFAULT_DART_SASS_VERSION = "1.102.0";

export const TeamConfigSchema = z.object({
  dartsassVersion: z.string().min(5),
});

export type TeamConfig = z.output<typeof TeamConfigSchema>;

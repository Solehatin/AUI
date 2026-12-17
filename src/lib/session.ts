export const SESSION_COOKIE = "aui_session";

export function isDemoKey(value: string | null | undefined): value is string {
  return value === "Senior_Simple" || value === "Young_Interactive" || value === "Mature_Efficient" || value === "Young_Guided";
}

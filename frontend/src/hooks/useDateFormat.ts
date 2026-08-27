import { useAppSelector } from "../store/hooks";
import { formatDate as _fmt, formatDateTime as _fmtDt, DateFormat, TimeFormat } from "../utils/dateFormat";

export function useDateFormat() {
  const prefs = useAppSelector((s) => s.preferences.prefs);
  const df = (prefs?.date_format ?? "DD/MM/YYYY") as DateFormat;
  const tf = (prefs?.time_format ?? "24h") as TimeFormat;

  return {
    formatDate: (iso: string | null) => _fmt(iso, df),
    formatDateTime: (iso: string) => _fmtDt(iso, df, tf),
  };
}

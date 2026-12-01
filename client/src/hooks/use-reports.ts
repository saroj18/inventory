import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { reportService } from "@/services/report.service";

export function useAdminDashboard() {
  return useQuery({
    queryKey: queryKeys.reports.adminDashboard,
    queryFn: () => reportService.adminDashboard(),
  });
}

export function useAdminReport() {
  return useQuery({
    queryKey: queryKeys.reports.adminReport,
    queryFn: () => reportService.adminReport(),
  });
}

export function useWholesalerDashboard() {
  return useQuery({
    queryKey: queryKeys.reports.wholesalerDashboard,
    queryFn: () => reportService.wholesalerDashboard(),
  });
}

export function useWholesalerReport() {
  return useQuery({
    queryKey: queryKeys.reports.wholesalerReport,
    queryFn: () => reportService.wholesalerReport(),
  });
}

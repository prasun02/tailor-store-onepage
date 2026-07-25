import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addStaffAccess, listStaffAccess, updateStaffAccess, type AddStaffAccessValues, type UpdateStaffAccessValues } from './staffAccessService';

export const staffAccessKeys = {
  all: ['staff-access'] as const,
  list: (shopId: string) => [...staffAccessKeys.all, shopId] as const,
};

export function useStaffAccess(shopId: string | null) {
  return useQuery({
    queryKey: staffAccessKeys.list(shopId ?? ''),
    queryFn: () => listStaffAccess(shopId ?? ''),
    enabled: Boolean(shopId),
  });
}

export function useAddStaffAccess(shopId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: AddStaffAccessValues) => addStaffAccess(shopId, values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: staffAccessKeys.list(shopId) });
    },
  });
}

export function useUpdateStaffAccess(shopId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: UpdateStaffAccessValues) => updateStaffAccess(shopId, values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: staffAccessKeys.list(shopId) });
    },
  });
}

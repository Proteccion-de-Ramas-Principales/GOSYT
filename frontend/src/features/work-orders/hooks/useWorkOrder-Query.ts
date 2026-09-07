import { useQuery } from '@tanstack/react-query';

export function useWorkOrderQuery() {
    return useQuery({
        queryKey: ['work-orders'],
        queryFn: async () => {
            //Peticion al backend
        },
    });
}
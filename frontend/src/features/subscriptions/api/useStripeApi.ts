import { useCallback } from "react";
import { useApiExecutor } from "@/hooks/api/useApiExecutor";
import { IAlertMessages } from "@/types/messages";

export function useStripePlansApi() {

    const { loading, executeApiCall } = useApiExecutor();

    // Hook para obtener los planes de stripe
    const getAllPlansService = useCallback(async (
        alertMessages: IAlertMessages = {}
    ): Promise<any[]> => {
        return executeApiCall(
            "payments/plans",
            "GET",
            null,
            alertMessages,
            (response: any) => Array.isArray(response) ? response : response?.data?.plan ?? []
        );

    }, [executeApiCall]);

    // Hook para crear una sesion de checkout de Stripe
    const createCheckoutSession = useCallback(async (
        payload: {
            companyId: number;
            planId: number;
            email: string;
            planName: string;
            amount: number;
            currency: string;
            days: number;
        },
        alertMessages: IAlertMessages = {}
    ): Promise<any> => {
        return executeApiCall(
            "payments/create-checkout-session",
            "POST",
            payload,
            alertMessages,
            (response: any) => response?.data
        );
    }, [executeApiCall]);

    //Hook para obtener el historia de pagos de la empresa
    const getPaymentHistory = useCallback(async (
        alertMessages: IAlertMessages = {}
    ): Promise<any[]> => {
        return executeApiCall(
            "payments/history",
            "GET",
            null,
            alertMessages,
            (response: any) => Array.isArray(response) ? response : response?.data ?? []
        );
    }, [executeApiCall]);

    return {
        loading,
        getAllPlansService,
        createCheckoutSession,
        getPaymentHistory
    }
}
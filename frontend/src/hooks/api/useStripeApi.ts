import { useCallback } from "react";
import { useApiExecutor, AlertMessages } from "./useApiExecutor";

export function useStripePlansApi(){

   const { loading, executeApiCall} = useApiExecutor();

    // Hook para obtener los planes de stripe
    const getAllPlansService = useCallback(async (
        alertMessages: AlertMessages = {}
    ): Promise<any[]> => {
        return executeApiCall(
            "payments/plans",
            "GET",
            null,
            alertMessages,
            (response: any) => response?.data ?? []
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
        alertMessages: AlertMessages = {}
    ): Promise<{ url: string}> =>{
        return executeApiCall(
            "payments/create-checkout-session",
            "POST",
            payload,
            alertMessages,
            (response: any) => response?.data
        );
    }, [executeApiCall]);

    //Hook para obtener el historia de pagos de la empresa
    const getPaymentHistory = useCallback(async(
        alertMessages: AlertMessages ={}
    ): Promise<any[]> =>{
        return executeApiCall(
            "payments/history",
            "GET",
            null,
            alertMessages,
            (response: any) => response?.data ?? []
        );
    }, [executeApiCall]);

    return {
        loading,
        getAllPlansService,
        createCheckoutSession,
        getPaymentHistory
    }
}
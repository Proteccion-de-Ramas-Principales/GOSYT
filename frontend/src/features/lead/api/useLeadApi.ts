import { useCallback } from "react";
import { useApiExecutor } from "@/hooks/api/useApiExecutor";
import type { 
    ICreateLeadPayLoad, 
    IConfirmLeadPayload,
    IResendCodePayload
} from "../types/lead.types";



export function useLeadApi(){
    const { loading, executeApiCall } = useApiExecutor();

    const createLead = useCallback(
        async (payload: ICreateLeadPayLoad) => {
            return  executeApiCall(
                'leads/register',
                'POST',
                payload
            )
        },
        [executeApiCall]
    );

    const verifyLead = useCallback(
        async(payload: IConfirmLeadPayload) => {
            return await executeApiCall(
                'leads/verify',
                'POST',
                payload
            );
        }, 
        [executeApiCall]
    )

    const resendVerificationCode = useCallback(
        async(payload: IResendCodePayload) => {
            return await executeApiCall(
                'leads/resend-code',
                'POST',
                payload
            );
        },
        [executeApiCall]
    )

    return{
        loading,
        createLead,
        verifyLead,
        resendVerificationCode,
    }
}


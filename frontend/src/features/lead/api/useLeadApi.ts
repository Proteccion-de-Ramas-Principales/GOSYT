import { useCallback } from "react";
import { useApiExecutor } from "@/hooks/api/useApiExecutor";
import type { 
    ICreateLeadPayLoad, 
    IConfirmLeadPayload,
    IResendCodePayload,
    IValidatedLead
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

    const validateInvitationToken = useCallback(
        async(token: string): Promise<IValidatedLead> => {
            return await executeApiCall(
                `validate-token?token=${encodeURIComponent(token)}`,
                'GET',
                null,
                null,
                (response: any) => {
                    // request() resuelve aunque el HTTP sea 4xx: el error
                    // viene en success:false y hay que convertirlo en throw
                    // para que la página muestre el estado "inválido".
                    if (!response?.success) {
                        throw new Error(response?.message || 'Token de invitación inválido.');
                    }
                    const lead = response?.data?.lead as IValidatedLead | undefined;
                    if (!lead?.email) {
                        throw new Error('La invitación no trae datos del lead.');
                    }
                    return lead;
                }
            );
        },
        [executeApiCall]
    )

    return{
        loading,
        createLead,
        verifyLead,
        resendVerificationCode,
        validateInvitationToken,
    }
}


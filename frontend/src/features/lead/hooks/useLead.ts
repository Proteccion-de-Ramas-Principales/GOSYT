import { useLeadApi } from "../api/useLeadApi";
import { 
    getBrowserInfo, 
    getOS 
} from "@/utils/debounce";
import type { 
    ICreateLeadPayLoad, 
    IConfirmLeadPayload, 
    IResendCodePayload
} from "../types/lead.types";



export function useLead() {    
    const { createLead, verifyLead, resendVerificationCode, validateInvitationToken, loading } = useLeadApi();

    const handleCreateLead = async(payload: ICreateLeadPayLoad) => {
    
            const browserInfo = getBrowserInfo();
            const osInfo = getOS();

            const finalPayload = {
                ...payload,
                browser: browserInfo.name || "unknown",
                browserVersion: browserInfo.version || "unknown",
                os: osInfo.name || "unknown"
            }
            return await createLead(finalPayload);
        
    };

    const handleVerify = async (payload: IConfirmLeadPayload) => {
        return await verifyLead(payload);
    }

    const handleResendVerifiCode = async(payload: IResendCodePayload) => {
        return await resendVerificationCode(payload);
    }

    const handleValidateInvitationToken = async(token: string) => {
        return await validateInvitationToken(token);
    }

    return {
        handleCreateLead,
        handleVerify,
        handleResendVerifiCode,
        handleValidateInvitationToken,
        loading
    }
}
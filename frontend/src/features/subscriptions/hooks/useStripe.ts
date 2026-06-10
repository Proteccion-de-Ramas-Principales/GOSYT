import { useStripePlansApi } from "@/features/subscriptions/api/useStripeApi";
import { useAuth } from "@/contexts/AuthContexts";

export const useStripe = () => {
    const { user, company } = useAuth();
    const {
        getAllPlansService,
        createCheckoutSession,
        getPaymentHistory
    } = useStripePlansApi();


    // Hook para obtener los planes de stripe 
    const fetchPlans = async () => {
        try {

            if (!company?.id || user?.role !== "owner") return;
            const plans = await getAllPlansService({
                errorTitle: "Error al obtener los planes"
            });
            console.log("plan desde useStripe", plans);
            return plans;
        } catch (error) {
            console.error(error);
        }
    };

    // Hook para crear una sesion de checkout
    const createCheckoutSessionPlan = async (plan: any) => {

        if (!company?.id || user?.role !== "owner") return;

        const payload = {
            companyId: company?.id || 0,
            planId: plan.id,
            email: user?.email || "",
            planName: plan.name,
            amount: plan.priceMonthly || 0,
            currency: plan.currency || "usd",
            days: 30,

        }
        try {
            const response = await createCheckoutSession(payload, {
                success: "Sesion de pago creada",
                errorTitle: "Error al crear sesion de pago"
            });

            console.log("Respuesta de checkout session:", response);

            // Intentamos extraer la URL venga donde venga (data, workOrder, raíz)
            const stripeUrl = response?.data?.url || response?.workOrder?.url || response?.url;

            if (stripeUrl) {
                window.location.href = stripeUrl;
            } else {
                console.error("No se encontró la URL en la respuesta:", response);
            }
        } catch (error) {
            console.error(error);
        }
    };

    // Hook para obtener el historial de pagos
    const fetchPaymentHistory = async () => {
        if (!company?.id || user?.role !== "owner") return;
        try {
            const response = await getPaymentHistory({
                success: "Historial de pagos obtenido",
                errorTitle: "Error al obtener historial de pagos"
            });
            return response;
        } catch (error) {
            console.error(error);
        }
    }

    return {
        fetchPlans,
        createCheckoutSessionPlan,
        fetchPaymentHistory,
    }

}













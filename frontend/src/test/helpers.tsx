import { AuthProvider } from "@/contexts/AuthContexts"
import { render } from "@testing-library/react"

export const renderWithProviders = (ui: React.ReactElement) => {
    return render(
        <AuthProvider>
            {ui}
        </AuthProvider>
    );
}
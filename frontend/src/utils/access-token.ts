let accessToken: string | null = null;

export const setMemoryAccessToken = (token: string | null) => {
    accessToken = token;
    
}

export const getMemoryAccessToken = (): string | null => accessToken;

export const clearMemoryAccessToken = () => {
    accessToken = null;
}
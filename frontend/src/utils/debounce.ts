export const debounce = (fn: Function, wait: number) => {
    let timeout : any;
    return (...args: any[]) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => fn.apply(this, args), wait);
    };
};

export const getBrowserInfo = () => {
    const agent = window.navigator.userAgent;
    const browserPatterns = {
        chrome: /Chrome\/([0-9]+)/i,
        firefox: /Firefox\/([0-9]+)/i,
        safari: /Version\/([0-9]+)\s+Safari/i,
        edge: /Edge\/([0-9]+)/i,
    };

    for (const name in browserPatterns) {
        const match = agent.match(browserPatterns[name as keyof typeof browserPatterns]);
        
        if (match) return { name, version: match[1]};
    }
    return {name:"unknown", version: "unknown"};
}

export const getOS = () => {
    const agent = window.navigator.userAgent;
    
    if(/win/i.test(agent)) return { name: 'Windows', version: 'N/A'};
    if(/mac/i.test(agent)) return { name: 'MacOS', version: 'N/A'};
    if(/linux/i.test(agent)) return { name: 'Linux', version: 'N/A'};
    if(/android/i.test(agent)) return { name: 'Android', version: 'N/A'};
    if(/iphone|ipad|ipod/i.test(agent)) return { name: 'iOS', version: 'N/A'};

    return { name: "Unknown", version: "N/A"};
}
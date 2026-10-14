export const siteData = {
    company: {
        name: "My Mudra Fincorp Pvt Ltd",
        email: "info@mymudrajharkhand.in",
        phone: "+91-XXXXXXXXXX",
        address: "Daltonganj"
    },

    services: [
        {
            id: 1,
            title: "Personal Loans",
            description: "Flexible personal loans for all your needs",
            icon: "💰"
        },
        {
            id: 2,
            title: "Business Loans",
            description: "Fuel your business growth with our financing",
            icon: "🏢"
        },
        {
            id: 3,
            title: "Home Loans",
            description: "Make your dream home a reality",
            icon: "🏠"
        },
        {
            id: 4,
            title: "Education Loans",
            description: "Invest in your future with education financing",
            icon: "🎓"
        }
    ],

    partners: [
        { id: 1, name: "HDFC", logo: "/img/hdfc.png" },
        { id: 2, name: "ICICI", logo: "/img/icici.jpg" },
        { id: 3, name: "AXIS BANK", logo: "/img/axis.png" },
        { id: 4, name: "BAJAJ FINANCE", logo: null },
        { id: 5, name: "CHOLA MANDALAM", logo: null },
        { id: 6, name: "YES BANK", logo: null },
        { id: 7, name: "BANK OF INDIA", logo: "/img/bankofindia.png" }
    ],

    appDownload: {
        playStore: "#", // Commented out for now
        apk: "/My Mudra Jharkhand.apk"
    }
};

export { siteData as config };
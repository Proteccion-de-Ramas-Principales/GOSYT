import dotenv from 'dotenv';
dotenv.config();

async function rawFetch() {
    console.log("Raw fetch to Resend API...");
    const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${process.env.API_KEY_RESEND}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            from: 'notificaciones@gosyt.co',
            to: ['felixstiven12@gmail.com'],
            subject: 'Raw Fetch Test',
            html: '<p>Testing raw fetch</p>'
        })
    });
    console.log("Status:", res.status); 
    const text = await res.text();
    console.log("Body:", text);
}

rawFetch();

import dotenv from 'dotenv';
dotenv.config();
import { Resend } from 'resend';

const resend = new Resend(process.env.API_KEY_RESEND);

async function testAll() {
    const addresses = [
        'GOSYT <notificaciones@gosyt.co>',
        'notificaciones@gosyt.co',
        'gosyt-account@gosyt.co',
        'GOSYT <gosyt-account@gosyt.co>',
        'notificaciones@send.gosyt.co'
    ];

    for (const from of addresses) {
        console.log(`Testing from: "${from}"...`);
        const res = await resend.emails.send({
            from,
            to: 'felixstiven12@gmail.com',
            subject: `Test ${from}`,
            html: '<p>Test</p>'
        });
        console.log(`Result for "${from}":`, res.data ? `SUCCESS ID: ${res.data.id}` : `ERROR: ${JSON.stringify(res.error)}`);
    }
}

testAll();

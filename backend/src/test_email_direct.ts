import dns from 'dns';
dns.setDefaultResultOrder('ipv4first');

import dotenv from 'dotenv';
dotenv.config();
import { emailService } from './services/email.service';

async function testEmailService() {
    console.log("Testing with ipv4first...");
    try {
        const res = await emailService.sendVerificationCode({
            destinationEmail: 'felixstiven12@gmail.com',
            verificationCode: '123456'
        });
        console.log("Result:", res);
    } catch (e) {
        console.error("Test Exception:", e);
    }
}

testEmailService();

import { Resend } from "resend";
const resend = new Resend("tu_api_key");
resend.emails.send({
    from: "GOSYT<gosyt-account@gosyt.co>",
    to: "felixstiven12@gmail.com",
    subject: "Test",
    html: "<h1>Test</h1>"
}).then(console.log).catch(console.error);

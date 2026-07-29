import { Resend } from "resend";
const resend = new Resend("re_hkyf6zZZ_P8FGjm7SqXkWFRvnwTKqBo1x");
resend.emails.send({
    from: "GOSYT<gosyt-account@gosyt.co>",
    to: "felixstiven12@gmail.com",
    subject: "Test",
    html: "<h1>Test</h1>"
}).then(console.log).catch(console.error);

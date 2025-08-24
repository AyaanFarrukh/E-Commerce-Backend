import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "ayaanfarrukhraza@gmail.com",
        pass: "ultlyomwnjcwdoaq"
    }
});

export default transporter;
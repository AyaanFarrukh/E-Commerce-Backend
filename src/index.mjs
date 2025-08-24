import dotenv from "dotenv";
dotenv.config();
import express from "express";
import session from "express-session";
import passport from "passport";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import allRoutes from "./routes/allRoutes.mjs";
import MongoStore from "connect-mongo";
import cors from "cors";
import { insertDummyProducts } from "./helpers/fakeCreations.mjs";
import { insertDummyStore } from "./helpers/fakeCreations.mjs";
import transporter from "./configs/emailConfig.mjs";

const app = express();
const PORT = 1500 || process.env.PORT;
console.log(process.env.MONGODB_URL)
console.log(process.env.GOOGLE_CLIENT_ID)
mongoose.connect(process.env.MONGODB_URL)
.then(() => console.log("mongodb is connected"))
.catch((err) => console.error(err)); //ultl yomw njcw doaq

app.use(cors({
    origin: (origin,callback) => {
        if(!origin) return callback(null,true);
        return callback(null,true)
    },
    credentials: true
}));
app.use(express.json());
app.use("/uploads", express.static("src/uploads"));
app.use(cookieParser("secret"));
app.use(session({
    secret: "secret",
    resave: false,
    saveUninitialized: false,
    signed: true,
    cookie: {
        secure: false,
        maxAge: 1000 * 60 * 60 * 24 
    },
    store: MongoStore.create({
        client: mongoose.connection.getClient(),
    })
}));
app.use(passport.initialize());
app.use(passport.session());

app.use(allRoutes);

app.get("/get-email", async (req,res) => {
 const mailOptions = {
    from: '"Ayaan Farrukh" ayaanfarrukhraza@gmail.com',
    to: "ayaanfarrukhraza@gmail.com",
    subject: "Hello This Is Nodemailer",
    text: "hello there!",
    html: "<h2>Html Here</h2> <a>Click Me</a>"
 }
 try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email Sent", info.messageId);
    return res.sendStatus(200);
 } catch (error) {
    console.log("failed")
 }
})

app.listen(PORT,() => {
    console.log("server is running")
});

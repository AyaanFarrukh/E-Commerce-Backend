import dotenv from "dotenv";
dotenv.config();
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { GoogleUser } from "../Schemas/GoogleUserSchema.mjs";

export default passport.use(
    new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL:  process.env.GOOGLE_CALLBACK_URL,
        scope: ["profile","email"]
    },
    async (accessToken,refreshToken,profile,done) => {
        let googleUser;
        try {
            googleUser = await GoogleUser.findOne({ googleId: profile.id });
        } catch (error) {
            return done(error,null);
            console.error(error);
        }

        try {
            if(!googleUser) {
                googleUser = new GoogleUser({
                    googleId: profile.id,
                    username: profile.displayName,
                    email: profile.emails[0].value,
                    profilePicture: profile.photos[0].value,
                    type: "Google"
                });

                googleUser = await googleUser.save();
            }
        } catch (error) {
            console.error(error);
            return done(error,null);
        }

        return done(null,googleUser);
    }
)
);
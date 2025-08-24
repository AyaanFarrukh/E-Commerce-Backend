import passport from "passport";
import { Strategy as localStrategy } from "passport-local";
import { User } from "../Schemas/UserSchema.mjs";
import { checkPassword } from "../helpers/hashing.mjs";
import { GoogleUser } from "../Schemas/GoogleUserSchema.mjs";

passport.serializeUser((user,done) => {
    try {
        if(!user) throw new Error("user isnt found to serialize");
        console.log(user);
        console.log("inside serilize")
        done(null,{ id: user.id , type: user.type || "local" });
    } catch (error) {
        console.error(error);
        done(error,null)
    }
});

passport.deserializeUser(async (user,done) => {
    let deserializeUser;
    console.log("deserrrr")
    try {
        if(user.type === "Google") {
            deserializeUser = await GoogleUser.findById(user.id);
        } else if(user.type === "local") {
        deserializeUser = await User.findById(user.id);
        }
        if(!deserializeUser) throw new Error("user isn't found to deserialize");
        console.log(deserializeUser);
        done(null,deserializeUser);
    } catch (error) {
        console.error(error);
        done(error,null);
    }
});

export default passport.use(
    new localStrategy({
        usernameField: "email",
        passwordField: "password"
    }, async (email,password,done) => {
        let loggedInUser;
        try {
            loggedInUser = await User.findOne({email});
            if(!loggedInUser)return  done(null,false, {message: "Invalid Email or register if u have not registered yet" , path: "email"})
            if(!checkPassword(password,loggedInUser.password)) return done(null,false, {message: "Invalid Password" , path: "password"})
        } catch (error) {
            console.error(error);
            done(error,null);
        }
        done(null,loggedInUser);
    })
);
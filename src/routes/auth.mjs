import { Router } from "express";
import { body,validationResult,matchedData } from "express-validator";
import { User } from "../Schemas/UserSchema.mjs";
import { hashPassword } from "../helpers/hashing.mjs";
import passport from "passport";
import "../strategies/localStrategy.mjs";

const router = Router();

router.post("/auth/register", 

    body("username")
    .notEmpty().withMessage("username cannot be empty") 
    .isLength({min: 3, max: 20}).withMessage("username must be of 3 to 20 characters")
    ,
    body("email")
    .notEmpty().withMessage("email cannot be empty") 
    .isLength({min: 3, max: 50}).withMessage("email must be of 3 to 20 characters")
    .isEmail().withMessage("it must be a email!")
    ,
    body("password")
    .notEmpty().withMessage("password cannot be empty") 
    .isLength({min: 3, max: 20}).withMessage("password must be of 3 to 20 characters")
    .isStrongPassword().withMessage("password must be strong")
    ,

    async (request,response) => {
        const result = validationResult(request);
        if(!result.isEmpty()) return response.status(400).send({success: false, errors: result.array()});
        const bodyData = matchedData(request);
        const hashedPassword = hashPassword(bodyData.password,10);
        bodyData.password = hashedPassword;
        let savedUser;
        try {
            const newUser = new User({...bodyData});
            savedUser = await newUser.save();
        } catch (error) {
            console.error(error);
            return response.status(500).send({ success: false, msg: "Username and Email Must Be Unique" });
        } 
        return response.status(201).send({success: true, user: savedUser});
    });

router.post("/auth/login" , (request,response,next) => {
   return passport.authenticate("local", (error, user, info) => {
    console.log(request.body);
    let s = true;
        if (error) {
          console.error(error);
          s = true;
          return response.status(500).send({ success: false, msg: "Internal Server Error" , path: "others" });
        }
        
        if (!user) {
          s = true;
          return response.status(401).send({ success: false, msg: info?.message || "Login Failed", path: "email" });
        }
        if(user && !error) {
            s = false;
        }

        if(s) return;
        
         request.logIn(user,(err) => {
             if(err) return response.status(500).send({success: false, msg: "Login Failed" , path: "others"});
             
        request.session.save((err) => {
            if (err) return response.status(500).send({ success: false, msg: "Session Save Failed" });
            console.log("Session after login:", request.session);
            return response.status(200).send({ success: true, msg: "User Logged In", user });
        
        });
        });

    })(request,response,next);
});

router.get("/auth/status" , (request,response) => {
    console.log(request.session);
    console.log (request.signedCookies , "cookies");
    request.user ? response.status(200).send({loggedInUser: request.user}) : response.sendStatus(401);
    console.log("request user",request.user);
});

router.get("/auth/logout" , (request,response) => {
    if(!request.user) return response.status(401).send({success: false, msg: "You Must Login First!"});
    request.session.destroy((err) => {
        if(err) return response.status(500).send({success: false, msg: "Internal Server Error"});
        response.clearCookie("connect.sid");
        console.log("User Successfully Logged Out");
        return response.status(200).send({success: true, msg: "User Successfully Logged Out"});
    });
});

export default router;
import { Router } from "express";
import passport from "passport";
import "../strategies/GoogleStrategy.mjs";

const router = Router();

router.get("/oauth/google", passport.authenticate("google"));
router.get("/auth/google/callback", passport.authenticate("google"), (request,response) => {
    console.log(request.user);
    response.redirect("http://localhost:3000/home");
});

router.get("/auth/user" , (request,response) => {
request.user ? response.send({success: true, user: request.user}) : response.send({success: false})
console.log("req-user",request.user);
})

export default router;
import { Router } from "express";
import authRoutes from "./auth.mjs";
import oAuthRoutes from "./oAuth.mjs";
import storeRoutes from "./stores.mjs";
import productsRoutes from "./Products.mjs";
import productRatingRoutes from "./rating/productsRating.mjs";
import cartRoutes from "./cart.mjs";
import OrderRoutes from "./orders.mjs";
import UserRoutes from "./users.mjs"

const router = Router();

router.use(authRoutes);
router.use(oAuthRoutes);
router.use(storeRoutes);
router.use(productsRoutes);
router.use(productRatingRoutes);
router.use(cartRoutes);
router.use(OrderRoutes);
router.use(UserRoutes);

export default router;
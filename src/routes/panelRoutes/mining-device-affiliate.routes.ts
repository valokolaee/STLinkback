// src/routes/auth.routes.ts
import { Router } from 'express';
import deviceAffiliateController from '../../controllers/mining-device-affiliate.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();


router.get('/', authenticate, deviceAffiliateController.getAll);
router.get('/:id', authenticate, deviceAffiliateController.getOne);
router.post('/getAllBy', authenticate, deviceAffiliateController.getAllBy);


router.post('/', authenticate, deviceAffiliateController.create);
router.put('/', authenticate, deviceAffiliateController.update);
router.delete('/:id', authenticate, deviceAffiliateController.delete);

// router.get('/', authenticate, deviceController.getOne);


export default router;

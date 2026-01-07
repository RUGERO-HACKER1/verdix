import { Router, RequestHandler } from 'express';
import { analyzeCropFeasibility, getDailyGuidance } from '../controllers/farmController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.post('/analyze', protect, analyzeCropFeasibility as unknown as RequestHandler);
router.get('/guidance', protect, getDailyGuidance as unknown as RequestHandler);

export default router;

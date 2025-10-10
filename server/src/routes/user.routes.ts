import { Router } from 'express';
import { index, show, store, update, destroy } from '../controllers/userController';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);
router.get('/', index);
router.get('/:id', show);
router.post('/', store);
router.put('/:id', update);
router.delete('/:id', destroy);
export default router;

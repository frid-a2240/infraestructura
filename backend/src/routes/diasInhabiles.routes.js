import { Router } from 'express';
import * as controller from '../controllers/diasInhabiles.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', controller.listar);
router.post('/', requireRole('admin'), controller.agregar);
router.delete('/:fecha', requireRole('admin'), controller.quitar);

export default router;

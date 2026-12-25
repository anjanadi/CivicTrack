import { Router } from 'express';
import { requireAuth, requireRole } from './middleware/auth.js';
import { upload } from './middleware/upload.js';
import * as auth from './controllers/auth.js';
import * as issues from './controllers/issues.js';
import * as admin from './controllers/admin.js';
import { CATEGORIES, DEPARTMENTS, STATUSES } from './constants.js';

const router = Router();
const adminOnly = [requireAuth, requireRole('admin')];

router.get('/meta', (req, res) =>
  res.json({ categories: CATEGORIES, departments: DEPARTMENTS, statuses: STATUSES })
);

router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.get('/auth/me', requireAuth, auth.me);

router.get('/issues', issues.listIssues);
router.get('/issues/nearby', issues.nearbyIssues); // must stay above /issues/:id
router.get('/issues/:id', issues.getIssue);
router.post('/issues', requireAuth, requireRole('citizen'), upload.single('photo'), issues.createIssue);
router.post('/issues/:id/support', requireAuth, requireRole('citizen'), issues.toggleSupport);
router.patch('/issues/:id/assign', adminOnly, issues.assignIssue);
router.patch(
  '/issues/:id/status',
  requireAuth,
  requireRole('admin', 'officer'),
  upload.single('afterPhoto'),
  issues.updateStatus
);

router.get('/admin/stats', adminOnly, admin.stats);
router.get('/admin/officers', adminOnly, admin.listOfficers);
router.post('/admin/officers', adminOnly, admin.createOfficer);

export default router;

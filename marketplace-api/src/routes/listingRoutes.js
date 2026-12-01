import { Router } from 'express';
import {
  createListing,
  listListings,
  myListings,
  getListing,
  updateListing,
  deleteListing,
} from '../controllers/listingController.js';
import { createInterest } from '../controllers/interestController.js';
import { createReport } from '../controllers/reportController.js';
import { validate } from '../middleware/validate.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { idParam } from '../validators/common.js';
import { createListingBody, updateListingBody, listQuery } from '../validators/listing.js';
import { createInterestBody, createReportBody } from '../validators/interest.js';

const router = Router();

router.get('/', validate({ query: listQuery }), listListings);
router.post('/', requireAuth, validate({ body: createListingBody }), createListing);

// Must come before '/:id' so "mine" isn't treated as an id.
router.get('/mine', requireAuth, myListings);

router.get('/:id', optionalAuth, validate({ params: idParam }), getListing);
router.patch('/:id', requireAuth, validate({ params: idParam, body: updateListingBody }), updateListing);
router.delete('/:id', requireAuth, validate({ params: idParam }), deleteListing);

router.post(
  '/:id/interests',
  requireAuth,
  validate({ params: idParam, body: createInterestBody }),
  createInterest
);
router.post(
  '/:id/reports',
  requireAuth,
  validate({ params: idParam, body: createReportBody }),
  createReport
);

export default router;

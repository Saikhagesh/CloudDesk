const express = require('express');
const crypto = require('node:crypto');
const controller = require('../controllers/ticketController');

const router = express.Router();

router.use((req, res, next) => {
    const key = process.env.DEMO_ACCESS_KEY;

    if (!key) {
        if (process.env.NODE_ENV === 'production' ||
            process.env.HOST === '0.0.0.0') {
            return res.status(503).json({
                message: 'Access key not configured'
            });
        }
        return next();
    }

    const supplied = req.get('Authorization') || '';
    const expected = `Bearer ${key}`;

    const hash = value =>
        crypto.createHash('sha256').update(value).digest();

    if (!crypto.timingSafeEqual(hash(supplied), hash(expected))) {
        return res.status(401).json({
            message: 'Unauthorized access'
        });
    }

    next();
});

router.get('/', controller.getTickets);
router.get('/:id', controller.getTicket);
router.post('/', controller.createTicket);
router.patch('/:id', controller.updateTicket);
router.delete('/:id', controller.deleteTicket);

module.exports = router;
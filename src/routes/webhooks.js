// /workspace/clean-vibedate/src/routes/webhooks.js
const router = require('express').Router();
const crypto = require('crypto');
const User = require('../models/User');

const JUMIO_WEBHOOK_SECRET = process.env.JUMIO_WEBHOOK_SECRET || 'jumio_secret';

router.post('/jumio', async (req, res) => {
  try {
    const signature = req.headers['x-jumio-signature'] || '';
    const payload = JSON.stringify(req.body);
    const computed = crypto.createHmac('sha256', JUMIO_WEBHOOK_SECRET).update(payload).digest('hex');

    if (signature && signature !== computed && process.env.NODE_ENV === 'production') {
      return res.status(403).json({ error: 'Firma inválida' });
    }

    const { transactionReference, verificationStatus, customerInternalReference } = req.body;
    if (!customerInternalReference) return res.status(400).json({ error: 'Ref de usuario requerida' });

    const user = await User.findById(customerInternalReference);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

    const isApproved = verificationStatus && verificationStatus.includes('APPROVED');
    user.jumioStatus = isApproved ? 'APPROVED' : 'DENIED';
    user.isVerified = isApproved;
    user.jumioTransactionId = transactionReference;
    await user.save();

    res.json({ success: true, isVerified: user.isVerified });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

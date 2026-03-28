const express = require('express');
const router = express.Router();
const controller = require('../controllers/certificate.controller');
const { auth } = require('../middlewares/auth.middleware');

router.get('/my-certificates', auth(), controller.getMyCertificates);
router.get('/verify/:certificateId', controller.verifyCertificate);
router.get('/:certificateId', controller.getCertificate);
router.post('/course/:courseId', auth(), controller.generateCertificate);

module.exports = router;

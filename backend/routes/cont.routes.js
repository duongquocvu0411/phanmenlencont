const express = require('express');
const router = express.Router();
const ContController = require('../controllers/cont.controller');
const asyncHandler = require('../utils/asyncHandler');

router.get('/', asyncHandler((req, res) => ContController.getAll(req, res)));
router.get('/:id', asyncHandler((req, res) => ContController.getById(req, res)));
router.post('/', asyncHandler((req, res) => ContController.create(req, res)));
router.put('/:id', asyncHandler((req, res) => ContController.update(req, res)));
router.delete('/:id', asyncHandler((req, res) => ContController.remove(req, res)));
/**
 * @swagger
 * tags:
 *   name: Conts 
 *   description: Cont management
 */

/**
 * @swagger
 * /api/conts:
 *   get:
 *     summary: Get all conts
 *     tags: [Conts]
 *     responses:
 *       200:
 *         description: List of conts
 */

/**
 * @swagger
 * /api/conts/{id}:
 *   get:
 *     summary: Get cont by ID
 *     tags: [Conts]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *     responses:
 *       200:
 *         description: A cont object
 *       404:
 *         description: Not found
 */

/**
 * @swagger
 * /api/conts:
 *   post:
 *     summary: Create new cont
 *     tags: [Conts]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               status:
 *                 type: string
 *     responses:
 *       201:
 *         description: Created
 */

/**
 * @swagger
 * /api/conts/{id}:
 *   put:
 *     summary: Update cont
 *     tags: [Conts]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Updated
 */

/**
 * @swagger
 * /api/conts/{id}:
 *   delete:
 *     summary: Delete cont
 *     tags: [Conts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200:
 *         description: Deleted
 */

module.exports = router;

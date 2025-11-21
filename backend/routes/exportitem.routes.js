// src/routes/exportitem.routes.js
const express = require('express');
const router = express.Router();
const ExportItemController = require('../controllers/exportitem.controller');
const asyncHandler = require('../utils/asyncHandler');

router.get('/', asyncHandler((req, res) => ExportItemController.getAll(req, res)));
router.get('/:id', asyncHandler((req, res) => ExportItemController.getById(req, res)));
router.post('/', asyncHandler((req, res) => ExportItemController.create(req, res)));
router.put('/:id', asyncHandler((req, res) => ExportItemController.update(req, res)));
router.delete('/:id', asyncHandler((req, res) => ExportItemController.remove(req, res)));

// get by contId
router.get('/by-cont/:contId', asyncHandler((req, res) => ExportItemController.getByContId(req, res)));

/**
 * @swagger
 * tags:
 *   name: ExportItems
 *   description: ExportItem management
 */

/**
 * @swagger
 * /api/exportitems:
 *   get:
 *     summary: Get all export items
 *     tags: [ExportItems]
 *     responses:
 *       200:
 *         description: List of export items
 */

/**
 * @swagger
 * /api/exportitems/{id}:
 *   get:
 *     summary: Get export item by ID
 *     tags: [ExportItems]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *     responses:
 *       200:
 *         description: An export item object
 *       404:
 *         description: Not found
 */

/**
 * @swagger
 * /api/exportitems:
 *   post:
 *     summary: Create new export item
 *     tags: [ExportItems]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               model:
 *                 type: string
 *               quantity:
 *                 type: integer
 *               loaded:
 *                 type: integer
 *               remaining:
 *                 type: integer
 *               status:
 *                 type: string
 *               contId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Created
 */

/**
 * @swagger
 * /api/exportitems/{id}:
 *   put:
 *     summary: Update export item
 *     tags: [ExportItems]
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
 *               model:
 *                 type: string
 *               quantity:
 *                 type: integer
 *               loaded:
 *                 type: integer
 *               remaining:
 *                 type: integer
 *               status:
 *                 type: string
 *               contId:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Updated
 */

/**
 * @swagger
 * /api/exportitems/{id}:
 *   delete:
 *     summary: Delete export item
 *     tags: [ExportItems]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200:
 *         description: Deleted
 */

/**
 * @swagger
 * /api/exportitems/by-cont/{contId}:
 *   get:
 *     summary: Get all export items by contId
 *     tags: [ExportItems]
 *     parameters:
 *       - in: path
 *         name: contId
 *         schema:
 *           type: integer
 *         required: true
 *     responses:
 *       200:
 *         description: List of export items for a cont
 */

module.exports = router;

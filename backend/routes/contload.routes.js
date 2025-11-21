// backend/routes/contload.routes.js
const express = require('express');
const router = express.Router();
const ContLoadController = require('../controllers/contload.controller');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/conts/:id/load
router.post('/:id/load', asyncHandler((req, res) => ContLoadController.loadToCont(req, res)));

/**
 * @swagger
 * /api/conts/{id}/load:
 *   post:
 *     summary: Load scanned items into a cont (process and update export items)
 *     tags: [Conts]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                     quantity:
 *                       type: integer
 *     responses:
 *       200:
 *         description: Updated export items
 *       400:
 *         description: Validation error
 *       404:
 *         description: Not found (cont or export item)
 */

router.post('/:id/check', asyncHandler((req, res) => ContLoadController.check(req, res)));
/**
 * @swagger
 * /api/conts/{id}/check:
 *   post:
 *     summary: Check if requested load quantity exceeds available remaining quantity for each item
 *     description: |
 *       Kiểm tra số lượng hàng chuẩn bị lên cont, xem có bị vượt quá số lượng còn lại hay không.  
 *       - **ok**: đủ số lượng, không vượt  
 *       - **over**: vượt số lượng, overBy = số lượng vượt  
 *       - **full**: mặt hàng đã đủ số lượng, không thể lên nữa  
 *       - **missing**: model không tồn tại trong export list của cont  
 *     tags: [Conts]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Cont ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                       example: "35e"
 *                     quantity:
 *                       type: integer
 *                       example: 2
 *     responses:
 *       200:
 *         description: Check result for each item
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       requested:
 *                         type: integer
 *                       available:
 *                         type: integer
 *                       status:
 *                         type: string
 *                         enum: [ok, over, full, missing, invalid_name, invalid_quantity]
 *                       overBy:
 *                         type: integer
 *                         example: 1
 *       400:
 *         description: Validation error
 *       404:
 *         description: Cont or export item not found
 */
router.get('/:id/history', ContLoadController.getHistory.bind(ContLoadController));
/**
 * @swagger
 * /api/conts/{id}/history:
 *   get:
 *     summary: Lấy lịch sử lên cont (Cont Load History)
 *     tags:
 *       - Cont Load
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID của cont
 * 
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Trang hiện tại
 * 
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Số bản ghi mỗi trang
 *
 *       - in: query
 *         name: model
 *         schema:
 *           type: string
 *         description: Lọc theo model
 *
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           default: createdAt
 *         description: Trường sắp xếp (createdAt | times | quantity)
 *
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: DESC
 *         description: Sắp xếp tăng hoặc giảm
 *
 *     responses:
 *       200:
 *         description: Danh sách lịch sử lên cont
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 10
 *                       model:
 *                         type: string
 *                         example: "35e"
 *                       quantity:
 *                         type: integer
 *                         example: 3
 *                       times:
 *                         type: integer
 *                         example: 4
 *                       contId:
 *                         type: integer
 *                         example: 2
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                 meta:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 20
 *                     total:
 *                       type: integer
 *                       example: 42
 *
 *       404:
 *         description: Không tìm thấy cont
 *       500:
 *         description: Lỗi server
 */


module.exports = router;

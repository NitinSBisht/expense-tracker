import { Router } from 'express';
import * as expenseController from '../controllers/expenseController';
import { requireAuth } from '../middlewares/authMiddleware';

const router = Router();

router.use(requireAuth);

router.post('/', expenseController.createExpense);
router.get('/', expenseController.getExpenses);
router.get('/summary', expenseController.getExpenseSummary);
router.get('/:id', expenseController.getExpense);
router.delete('/:id', expenseController.deleteExpense);

export default router;

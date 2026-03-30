import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import * as expenseService from '../services/expenseService';

export const createExpense = catchAsync(async (req: Request, res: Response) => {
  const expense = await expenseService.createExpense((req as any).user.id, req.body);
  res.status(201).json({
    status: 'success',
    data: expense,
  });
});

export const getExpenses = catchAsync(async (req: Request, res: Response) => {
  const result = await expenseService.getExpenses((req as any).user.id, req.query);

  if (req.query.download === 'csv') {
    const csvLines = ['Date,Title,Category,Amount,Tags,Note'];
    result.expenses.forEach((exp: any) => {
      const date = exp.date ? new Date(exp.date).toISOString().split('T')[0] : '';
      const title = exp.title ? String(exp.title).replace(/"/g, '""') : '';
      const category = exp.category ? String(exp.category).replace(/"/g, '""') : '';
      const note = exp.note ? String(exp.note).replace(/"/g, '""') : '';
      const tags = exp.tags ? JSON.stringify(exp.tags).replace(/"/g, '""') : '';
      
      csvLines.push(`"${date}","${title}","${category}",${exp.amount},"${tags}","${note}"`);
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="expenses_export.csv"');
    return res.status(200).send(csvLines.join('\n'));
  }

  res.status(200).json({
    status: 'success',
    data: result,
  });
});

export const getExpense = catchAsync(async (req: Request, res: Response) => {
  const expense = await expenseService.getExpense((req as any).user.id, (req.params as any).id);
  res.status(200).json({
    status: 'success',
    data: expense,
  });
});

export const deleteExpense = catchAsync(async (req: Request, res: Response) => {
  await expenseService.deleteExpense((req as any).user.id, (req.params as any).id);
  res.status(204).json({
    status: 'success',
    data: null,
  });
});

export const getExpenseSummary = catchAsync(async (req: Request, res: Response) => {
  const summary = await expenseService.getExpenseSummary((req as any).user.id);
  res.status(200).json({
    status: 'success',
    data: summary,
  });
});

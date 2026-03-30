import { Expense } from '../models';
import { generateExpenseDetails } from './aiService';
import { AppError } from '../utils/AppError';
import { Op } from 'sequelize';

export const createExpense = async (userId: string, data: any) => {
  const { title, amount, date, userNote } = data;

  const aiClassification = await generateExpenseDetails(title, amount, userNote);

  const expense = await Expense.create({
    userId,
    title,
    amount,
    date: date || new Date(),
    category: aiClassification.category,
    tags: aiClassification.tags,
    note: aiClassification.note,
  });

  return expense;
};

import { executeDynamicQuery } from './dynamicQueryService';

export const getExpenses = async (userId: string, query: any) => {
  const { category, tag } = query;
  const where: any = { userId };

  if (category) {
    where.category = category;
  }

  if (tag) {
    if (Expense.sequelize) {
      where[Op.and] = Expense.sequelize.where(
        Expense.sequelize.cast(Expense.sequelize.col('tags'), 'CHAR'),
        { [Op.substring]: `"${tag}"` }
      );
    }
  }

  const result = await executeDynamicQuery({
    model: Expense,
    query,
    where,
    searchableFields: ['title', 'note'], // allows generalized text search
    defaultOrder: [['date', 'DESC']],
  });

  return {
    total: result.total,
    page: result.page,
    limit: result.limit,
    expenses: result.data,
  };
};

export const getExpense = async (userId: string, expenseId: string) => {
  const expense = await Expense.findOne({ where: { id: expenseId, userId } });
  if (!expense) {
    throw new AppError('Expense not found', 404);
  }
  return expense;
};

export const deleteExpense = async (userId: string, expenseId: string) => {
  const expense = await Expense.findOne({ where: { id: expenseId, userId } });
  if (!expense) {
    throw new AppError('Expense not found', 404);
  }
  await expense.destroy();
  return null;
};

export const getExpenseSummary = async (userId: string) => {
  const expenses = await Expense.findAll({ where: { userId } });
  
  const summary: Record<string, number> = {};
  let totalSpent = 0;

  expenses.forEach(ex => {
    totalSpent += ex.amount;
    if (summary[ex.category]) {
      summary[ex.category] += ex.amount;
    } else {
      summary[ex.category] = ex.amount;
    }
  });

  return {
    totalSpent,
    categorySummary: summary,
  };
};

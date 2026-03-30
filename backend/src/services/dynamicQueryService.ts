import { Model, ModelStatic, FindAndCountOptions } from 'sequelize';

interface DynamicQueryOptions {
  model: ModelStatic<Model>;
  query: any;
  where?: any;
  searchableFields?: string[];
  defaultOrder?: any[];
}

export const executeDynamicQuery = async ({
  model,
  query,
  where = {},
  searchableFields = [],
  defaultOrder = [['createdAt', 'DESC']]
}: DynamicQueryOptions) => {
  const { limit = 5, page = 1, sort, search, download } = query;

  const filters: any = { ...where };

  // Handle generalized searchable string fields if any
  if (search && searchableFields.length > 0) {
    const { Op } = require('sequelize');
    filters[Op.or] = searchableFields.map(field => ({
      [field]: { [Op.substring]: search }
    }));
  }

  // Build sorting
  let order = defaultOrder;
  if (sort) {
    order = sort.split(',').map((s: string) => {
      if (s.startsWith('-')) return [s.substring(1), 'DESC'];
      return [s, 'ASC'];
    });
  }

  // Handle CSV bypass or Pagination
  const isExport = download === 'csv' || query.pagination === 'false' || query.limit === '0';
  const queryLimit = isExport ? undefined : Number(limit);
  const queryOffset = isExport ? undefined : (Number(page) - 1) * Number(limit);

  const options: FindAndCountOptions = {
    where: filters,
    order,
  };

  if (queryLimit !== undefined) options.limit = queryLimit;
  if (queryOffset !== undefined) options.offset = queryOffset;

  const { count, rows } = await model.findAndCountAll(options);

  return {
    total: count,
    page: isExport ? 1 : Number(page),
    limit: queryLimit ?? count,
    data: rows,
  };
};

import { range } from 'ramda';
import { useEffect, useState } from 'react';

export const PAGINATION_SIZE = 1000;

export const usePagination = (items: number, size: number) => {
  const [page, setPage] = useState(1);
  const total = Math.ceil(items / size);
  const offset = (page - 1) * size;
  useEffect(() => {
    setPage(1);
  }, [items, size]);
  return { page, setPage, total, offset };
};

export const getPagesRange = (visible: number, pages: number, page = 1) => {
  const min = Math.max(1, page - Math.floor(visible / 2));
  const max = Math.min(pages, min + visible);
  return range(min, max + 1);
};

export const normalizeInput = (input: string) => {
  const trimmedInput = input.trim();
  return trimmedInput.length > 0
    ? trimmedInput.toUpperCase().replace(/[^A-Z]/, '')
    : trimmedInput;
};

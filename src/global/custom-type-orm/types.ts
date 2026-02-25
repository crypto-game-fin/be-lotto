export class PaginationResponse<T> {
  data: T[];
  totalPages: number;
  totalRecords: number;
  currentPage: number;
}

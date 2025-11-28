export interface ErrorDetail {
  field?: string;
  message: string;
}

export interface BaseErrorResponse {
  success: false;
  message: string;
  errors?: ErrorDetail[];
}
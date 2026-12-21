export type ErrorAction = 'retry' | 'first-page' | 'none';

export interface ErrorView {
  message: string;
  action: ErrorAction;
}

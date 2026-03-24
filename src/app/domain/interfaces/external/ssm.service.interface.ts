export interface ISsmService {
  getParameter(
    parameterName: string,
    withDecryption?: boolean,
  ): Promise<string>;
}

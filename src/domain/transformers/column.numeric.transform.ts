export class ColumnNumericTransformer {
  to(data: number): number | null {    
    return isNaN(data) ? null : data;
  }

  from(data: string): number {
    return parseFloat(data);
  }

  static getInstance(): ColumnNumericTransformer {
    return new ColumnNumericTransformer();
  }
}

export default class UpdateUnifiedReportVerticalUseCaseInput {
  id: number
  name: string

  constructor(input: { id: number; name: string }) {
    this.id = input.id
    this.name = input.name
  }
}


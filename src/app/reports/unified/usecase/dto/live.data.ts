export default class LiveData {
    reach: number
    lifts: number
    externalId: string

    constructor(externalId: string, reach: number, lifts: number) {
        this.externalId = externalId
        this.reach = reach
        this.lifts = lifts
    }
}
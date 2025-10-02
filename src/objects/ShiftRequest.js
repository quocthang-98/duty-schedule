export class ShiftRequest {

    constructor(personId, name, preferredDay, preferredShift) {
        this.personId = personId;
        this.name = name;
        this.preferredDay = preferredDay;
        this.preferredShift = preferredShift;
    }

    getPersonId() {
        return this.personId;
    }

    getName() {
        return this.name;
    }

    getPreferredDay() {
        return this.preferredDay;
    }

    getPreferredShift() {
        return this.preferredShift;
    }

    toString() {
        return `ShiftRequest from ${this.name} (ID: ${this.personId}): Day ${this.preferredDay} - Shift #${this.preferredShift}`;
    }
}
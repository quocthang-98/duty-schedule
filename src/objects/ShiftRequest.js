export class ShiftRequest {

    constructor(personId, name, team, year, preferredDay, preferredShift) {
        this.personId = personId;
        this.name = name;
        this.team = team;
        this.year = year;
        this.preferredDay = preferredDay;
        this.preferredShift = preferredShift;
    }

    getPersonId() {
        return this.personId;
    }

    getName() {
        return this.name;
    }

    getTeam() {
        return this.team;
    }

    getYear() {
        return this.year;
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
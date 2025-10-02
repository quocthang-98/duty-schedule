export class Shift {

  static DEFAULT_MAX_PEOPLE = 2;

  constructor(dayNumber, shiftNumber, maxPeople = Shift.DEFAULT_MAX_PEOPLE) {
    this.dayNumber = dayNumber;
    this.shiftNumber = shiftNumber;
    this.maxPeople = maxPeople;

    this.placements = []; // Shift slots
  }

  getDay() {
    return this.dayNumber;
  }

  getShift() {
    return this.shiftNumber;
  }

  addPerson(shiftRequest) {

    if (this.placements.length < this.maxPeople) {
      this.placements.push(shiftRequest);
      return true;
    }

    return false;
  }

  removePerson(personId) {

    const index = this.placements.findIndex(request => request.getPersonId() === personId);

    if (index > -1) {
      this.placements.splice(index, 1);
      return true;
    }

    return false;
  }
}
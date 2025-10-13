export class Shift {

  static DEFAULT_MAX_PEOPLE = 2;

  constructor(dayNumber, shiftNumber, maxPeople = Shift.DEFAULT_MAX_PEOPLE, placements = []) {
    this.dayNumber = dayNumber;
    this.shiftNumber = shiftNumber;
    this.maxPeople = maxPeople;

    this.placements = placements; // Shift slots
    this.id = `shift-${this.dayNumber}-${this.shiftNumber}`;
  }

  getDay() {
    return this.dayNumber;
  }

  getShift() {
    return this.shiftNumber;
  }

  getShiftId() {
    return this.id;
  }

  getMaxPlacements() {
    return this.maxPeople;
  }

  getPlacements() { 
    return this.placements;
  }

  getRequestKey() {
    return `${this.dayNumber}-${this.shiftNumber}`;
  }

  addPerson(person) {
    if (this.placements.length >= this.maxPeople)
      return null;

    const newPlacements = [...this.placements, person];

    return new Shift(this.dayNumber, this.shiftNumber, this.maxPeople, newPlacements);
  }

  removePersonById(personId) {
    const newPlacements = this.placements.filter(
      person => person.id !== personId
    )

    // If no change?
    if (newPlacements.length === this.placements.length) {
      return this
    }

    return new Shift(this.dayNumber, this.shiftNumber, this.maxPeople, newPlacements);
  }
}
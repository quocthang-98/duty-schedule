import { Shift } from "./Shift";

export class Timetable {

  static SHIFT_COUNT = 3;
  static DAY_COUNT = 6;
  static DEFAULT_PEOPLE_PER_SHIFT = 2;
  static SHIFT_START = 1; // Shifts 1, 2, 3, etc.
  static DAY_START = 2; // 2 - 7 (Mon to Sat)

  #shiftLookupMap = new Map();

  constructor(days = Timetable.DAY_COUNT, shifts = Timetable.SHIFT_COUNT, peoplePerShift = Timetable.DEFAULT_PEOPLE_PER_SHIFT, instance = null) {
    this.days = days;
    this.shifts = shifts;
    this.peoplePerShift = peoplePerShift;

    // Initialize the timetable: timetable[shiftIndex][dayIndex]
    this.timetable = instance || this.#createTimetable();

    // Start building the Lookup map (for Shift searching)
    this.#buildLookupMap();
  }

  #createTimetable() {

    let timetable = [];
    // Days
    for (let d = 0; d < this.days; d++) {
      let dayColumn = [];

      const humanDay = d + Timetable.DAY_START;

      // Shifts
      for (let s = 0; s < this.shifts; s++) {
        const humanShift = s + Timetable.SHIFT_START;

        const newShift = new Shift(humanDay, humanShift, this.peoplePerShift);
        dayColumn.push(newShift);
      }

      timetable.push(dayColumn);
    }

    return timetable;
  }

  getShift(dayNumber, shiftNumber) {

    // Translates indices
    const dayIndex = dayNumber - Timetable.DAY_START;
    const shiftIndex = shiftNumber - Timetable.SHIFT_START;

    if (
      dayIndex >= 0 && dayIndex < this.days
      &&
      shiftIndex >= 0 && shiftIndex < this.shifts
    ) {
      return this.timetable[dayIndex][shiftIndex];
    }

    console.error(`ERROR: Indices [Day ${dayIndex}, Shift ${shiftIndex}] are out of bounds.`);
    return null;
  }

  #buildLookupMap() {
    this.timetable.forEach(dayCol => {
      dayCol.forEach(shift => {
        this.#shiftLookupMap.set(shift.getShiftId(), shift);
      })
    })
  }

  getShiftById(shiftId) {
    return this.#shiftLookupMap.get(shiftId);
  }

  assignPersonToShift(targetShiftId, person) {

    const prevShift = this.getShiftById(targetShiftId);

    if (!prevShift) {
      return this;
    }

    const newShift = prevShift.addPerson(person);

    if (!newShift) {
      return this;
    }

    // Check if the person's requests include this shift key
    const shiftKey = prevShift.getRequestKey();

    const requestedShiftKeys = person.requests.map(req => `${req.day}-${req.shift}`);

    // if the person did not request for this shift
    if (!requestedShiftKeys.includes(shiftKey)) {
      return this; // return the original timetable instance
    }

    let dayIndex = -1;
    let shiftIndex = -1;

    for (let d = 0; d < this.timetable.length; d++) {
      const index = this.timetable[d].findIndex(shift => shift.getShiftId() === targetShiftId);
      if (index !== -1) {
        dayIndex = d;
        shiftIndex = index;
        break;
      }
    }

    const newTimetableInstance = this.timetable.slice();
    const newDayColumn = newTimetableInstance[dayIndex].slice();

    newDayColumn[shiftIndex] = newShift;
    newTimetableInstance[dayIndex] = newDayColumn;

    // (immutable)
    return new Timetable(this.days, this.shifts, this.peoplePerShift, newTimetableInstance);
  }

  removePersonFromShift(targetShiftId, personId) {

    const oldShift = this.getShiftById(targetShiftId);

    if (!oldShift)
      return this;

    const newShift = oldShift.removePersonById(personId);

    // tried to remove but there is no change
    if (newShift === oldShift)
      return this;

    const parts = targetShiftId.split('-'); // e.g., ["shift", "2", "1"]
    const dayNumber = parseInt(parts[1]);
    const shiftNumber = parseInt(parts[2]);

    const dayIndex = dayNumber - Timetable.DAY_START;
    const shiftIndex = shiftNumber - Timetable.SHIFT_START;

    if (dayIndex < 0 || dayIndex >= this.days || shiftIndex < 0 || shiftIndex >= this.shifts)
      return this;

    // say, the loop above fails
    if (shiftIndex === -1)
      return this;

    // get the timetable
    const newTimetableInstance = this.timetable.slice();

    // get the column
    const newDayColumn = newTimetableInstance[dayIndex].slice();

    // modify column
    newDayColumn[shiftIndex] = newShift;

    // paste in the modified column
    newTimetableInstance[dayIndex] = newDayColumn;

    return new Timetable(this.days, this.shifts, this.peoplePerShift, newTimetableInstance);
  }

  removePersonFromAllShifts(personId) {
    let currentTimetable = this;

    currentTimetable.timetable.forEach(dayCol => {
      dayCol.forEach(shift => {
        const isAssigned = shift.getPlacements().some(person => person.id === personId);

        if (isAssigned)
          currentTimetable = currentTimetable.removePersonFromShift(shift.getShiftId(), personId);
      })
    });

    return currentTimetable;
  }

  movePersonToShift(targetShiftId, person) {

    const instanceWithoutPerson = this.removePersonFromAllShifts(person.id);
    const finalTimetable = instanceWithoutPerson.assignPersonToShift(targetShiftId, person);

    // this means the assignment failed
    // in other words, that person didn't request for the new shift
    if (finalTimetable === instanceWithoutPerson) {
      // Two cases:
      // Case A: The person was initially UNASSIGNED: The instanceWithoutPerson is the same as 'this'. Returning either is fine.
      // Case B: Person was initially ASSIGNED: The move failed. The person must be reassigned.
      // We must return the original instance ('this') to snap them back.
      return this;
    }

    return finalTimetable;
  }

  findShiftByPersonId(personId) {
    for (const dayCol of this.timetable) {
      for (const shift of dayCol) {
        if (shift.getPlacements().some(p => p.id === personId)) {
          return (
            {
              shift: shift,
              shiftId: shift.getShiftId(),
            }
          );
        }
      }
    }

    return null; // this person hasn't been assigned to any Shifts
  }

  swapPeople(personA, personB) {

    const shiftBLocation = this.findShiftByPersonId(personB.id);

    // Safe check
    if (!shiftBLocation)
      return this;

    const shiftB = shiftBLocation.shift;
    const shiftBId = shiftBLocation.shiftId;

    // Validation: Can Person A be assigned to B's shift?
    const shiftBKey = shiftB.getRequestKey();
    const requestedShiftKeysA = personA.requests.map(req => `${req.day}-${req.shift}`);

    if (!requestedShiftKeysA.includes(shiftBKey)) {
      console.log(`${personA.name} didn't register that shift of ${personB.name}`);
      return this;
    }

    // Determine Swap type
    let finalTimetable = this;

    // Case A: Card-to-Chip swap
    const shiftALocation = this.findShiftByPersonId(personA.id);
    if (!shiftALocation) { // A is Unassigned
      const tempRemovedB = finalTimetable.removePersonFromShift(shiftBId, personB.id);
      finalTimetable = tempRemovedB.assignPersonToShift(shiftBId, personA);
      // Now A is in Shift B, and B is Unassigned
    }

    // Case B: Chip-to-Chip swap
    else {
      const shiftAId = shiftALocation.shiftId;
      const shiftA = shiftALocation.shift;

      // Validation: Can Person B be assigned to A's shift?
      const shiftAKey = shiftA.getRequestKey();
      const requestedShiftKeysB = personB.requests.map(req => `${req.day}-${req.shift}`);

      if (!requestedShiftKeysB.includes(shiftAKey)) {
        console.log(`${personB.name} didn't register that shift of ${personA.name}`);
        return this;
      }

      // Remove both from their own shift
      const tempRemovedBoth = finalTimetable
        .removePersonFromShift(shiftAId, personA.id)
        .removePersonFromShift(shiftBId, personB.id);

      // Place A in B
      const tempAssignedA = tempRemovedBoth.assignPersonToShift(shiftBId, personA);

      // Place B in A
      finalTimetable = tempAssignedA.assignPersonToShift(shiftAId, personB);
    }

    return finalTimetable;
  }
}
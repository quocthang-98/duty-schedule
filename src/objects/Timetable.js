import { Shift } from "./Shift";

export class Timetable {

    static SHIFT_COUNT = 3;
    static DAY_COUNT = 6;
    static DEFAULT_PEOPLE_PER_SHIFT = 2;
    static SHIFT_START = 1; // Shifts 1, 2, 3, etc.
    static DAY_START = 2; // 2 - 7 (Mon to Sat)

    constructor(days = Timetable.DAY_COUNT, shifts = Timetable.SHIFT_COUNT, peoplePerShift = Timetable.DEFAULT_PEOPLE_PER_SHIFT) {
        this.days = days;
        this.shifts = shifts;
        this.peoplePerShift = peoplePerShift;

        // Initialize the timetable: timetable[shiftIndex][dayIndex]
        this.timetable = this.#createShiftTimetable();
    }

    #createShiftTimetable() {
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

}
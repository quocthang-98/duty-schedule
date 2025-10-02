/* 
    This is the smart component focuses on executing the algorithm and generating the final data
*/

import { Timetable } from "@/objects";
import {
    getCleanResponsesArray,
    getAllShiftRequests
} from "@/utils/dataProcessor";
import {
    calculateSlotScarcity,
    calculatePersonDifficulty,
    sortRequestsByRisk
} from "@/utils/schedulingMetrics";

export default function ScheduleGenerator({ responses }) {

    const cleanData = getCleanResponsesArray(responses);
    const shiftRequests = getAllShiftRequests(cleanData);

    const slotScarcityMap = calculateSlotScarcity(shiftRequests);
    const personDifficultyMap = calculatePersonDifficulty(shiftRequests);
    const riskComparator = sortRequestsByRisk(slotScarcityMap, personDifficultyMap);

    // Sort the requests by priority
    shiftRequests.sort(riskComparator);

    // -- THE ASSIGNMENT PROCESS --
    const finalTimetable = new Timetable();
    const assignedPersonIds = new Set(); // track people who've been assigned

    for (const request of shiftRequests) {
        // get the personId of the requestor
        const personId = request.getPersonId();

        // this person is assigned somewhere?
        if (assignedPersonIds.has(personId)) {
            continue;
        }

        // define the target shift
        const targetShift = finalTimetable.getShift(request.getPreferredDay(), request.getPreferredShift());

        // attempt to assign to that shift
        const isAssigned = targetShift?.addPerson(request);

        // successfully assigned? Add to the list above
        if (isAssigned)
            assignedPersonIds.add(personId);
    }

    const scheduleMetadata = {
        timetable: finalTimetable,
        assignedCount: assignedPersonIds.size,
        totalRequests: shiftRequests.length,
    }

    return (
        <ScheduleDisplay scheduleData={scheduleMetadata} />
    );
}
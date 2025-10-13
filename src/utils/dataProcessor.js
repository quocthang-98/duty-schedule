// After getting the raw responses from the API, use this for a cleaner response.
// This function returns an array.

import { ShiftRequest } from "@/objects";

// Note that the form's structure is hardcoded here, so be sure to set up the form properly on Google Forms.
export const getCleanResponsesArray = (data) => {

  const structure = data.structure;
  const formResponses = data.responses;
  const cleanResponsesArray = [];

  const questionIdMapping = {
    name: structure.items[0].questionItem.question.questionId,
    year: structure.items[1].questionItem.question.questionId,
    team: structure.items[2].questionItem.question.questionId,
    registeredShifts: {
      firstShift: structure.items[3].questionGroupItem.questions[0].questionId,
      secondShift: structure.items[3].questionGroupItem.questions[1].questionId,
      thirdShift: structure.items[3].questionGroupItem.questions[2].questionId,
    },
    notes: structure.items[4].questionItem.question.questionId,
  }

  const keyOutputOrder = [
    'responseId',
    'submittedAt',
    'name',
    'year',
    'team',
    'registeredShifts',
    'notes'
  ]

  formResponses.forEach(response => {

    const entry = {};

    keyOutputOrder.forEach(key => {
      if (key === 'responseId') {
        entry[key] = response.responseId;
      } else if (key === 'submittedAt') {
        entry[key] = response.lastSubmittedTime;
      }

      // Single-value responses
      else if (['name', 'year', 'team', 'notes'].includes(key)) {
        const questionId = questionIdMapping[key];
        const answer = response.answers[questionId];

        const value = answer?.textAnswers?.answers[0]?.value ?? null;

        entry[key] = value;
      }

      // Grid response
      else if (key === 'registeredShifts') {
        const shiftEntry = {};
        const shiftMapping = questionIdMapping.registeredShifts;

        for (const shiftKey in shiftMapping) {
          const questionId = shiftMapping[shiftKey];
          const answer = response.answers[questionId];

          const answersArray = answer?.textAnswers?.answers;

          let value;

          if (!answersArray || answersArray.length === 0) {
            // No answer for this shift
            value = [];
          } else {
            // At least one answer for this shift
            value = answersArray.map(a => a.value);
          }

          shiftEntry[shiftKey] = value
        }

        entry[key] = shiftEntry;
      }
    });

    cleanResponsesArray.push(entry);
  });

  return cleanResponsesArray;
};

// Normalize Vietnamese text
export function normalizeVietnameseText(dayString) {
  if (!dayString) return;

  return dayString
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/\s+/g, "")
    .toLowerCase()
    .trim();
}

const DAY_STRING_TO_INDEX_MAP = {
  // MONDAY (Thứ Hai) => Index 2
  'thu2': 2,
  'thuhai': 2,
  'monday': 2,

  // TUESDAY (Thứ Ba) => Index 3
  'thu3': 3,
  'thuba': 3,
  'tuesday': 3,

  // WEDNESDAY (Thứ Tư) => Index 4
  'thu4': 4,
  'thutu': 4,
  'wednesday': 4,

  // THURSDAY (Thứ Năm) => Index 5
  'thu5': 5,
  'thunam': 5,
  'thursday': 5,

  // FRIDAY (Thứ Sáu) => Index 6
  'thu6': 6,
  'thusau': 6,
  'friday': 6,

  // SATURDAY (Thứ Bảy) => Index 7
  'thu7': 7,
  'thubay': 7,
  'saturday': 7,
};

export const convertDayIndexToString = (index) => {
  switch (index) {
    case 2:
      return "Thứ Hai";
    case 3:
      return "Thứ Ba";
    case 4:
      return "Thứ Tư";
    case 5:
      return "Thứ Năm";
    case 6:
      return "Thứ Sáu";
    case 7:
      return "Thứ Bảy";
    case 8:
      return "Chủ Nhật";
    default:
      throw new Error('Invalid day index: ' + index);
  }
}

export const getAllShiftRequests = (data) => {

  const cleanData = getCleanResponsesArray(data); // needs a clean data object first

  const shiftMapping = {
    firstShift: 1,
    secondShift: 2,
    thirdShift: 3,
  };

  let allShiftRequests = [];

  cleanData.forEach(response => {

    const personId = response.responseId;
    const name = response.name;
    const team = response.team;
    const year = response.year;

    const registeredShifts = response.registeredShifts;

    for (const key in registeredShifts) {
      const shiftNumber = shiftMapping[key];
      const daysArray = registeredShifts[key];

      daysArray.forEach(day => {
        const dayLabel = normalizeVietnameseText(day);
        const dayNumber = DAY_STRING_TO_INDEX_MAP[dayLabel];

        if (dayNumber) {
          const shiftRequest = new ShiftRequest(personId, name, team, year, dayNumber, shiftNumber);
          allShiftRequests.push(shiftRequest);
        }
      })
    }
  })

  return allShiftRequests;

}

export const getAllPersonRequests = (data) => {

  const shiftArray = getAllShiftRequests(data);

  const grouped = shiftArray.reduce((acc, item) => {
    const id = item.personId;

    if (!acc[id]) {
      acc[id] = {
        id,
        name: item.name,
        team: item.team,
        year: item.year,
        requests: [],
      };
    }

    acc[id].requests.push({
      day: item.preferredDay,
      shift: item.preferredShift,
    });

    return acc;
  }, {});

  return Object.values(grouped);
}
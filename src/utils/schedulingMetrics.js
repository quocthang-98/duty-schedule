export function calculateSlotScarcity(allShiftRequests) {

  const scarcityMap = new Map();

  allShiftRequests.forEach(request => {
    
    const day = request.getPreferredDay();
    const shift = request.getPreferredShift();

    const slotKey = `${day}-${shift}`;
    
    const currentCount = scarcityMap.get(slotKey) || 0;
    scarcityMap.set(slotKey, currentCount + 1);
  });

  return scarcityMap;
}

export function calculatePersonDifficulty(allShiftRequests) {

  const personDifficultyMap = new Map();

  allShiftRequests.forEach(request => {

    const personId = request.getPersonId();

    const currentCount = personDifficultyMap.get(personId) || 0;
    personDifficultyMap.set(personId, currentCount + 1);
  });

  return personDifficultyMap;
}

// Further expansion:
// add more utility function here to produce a new map, then use it in sortRequestsByRisk + ScheduleGenerator component
// ...

export function sortRequestsByRisk(slotScarcityMap, personDifficultyMap) {

  return (requestA, requestB) => {

    const keyA = `${requestA.getPreferredDay()}-${requestA.getPreferredShift()}`;
    const keyB = `${requestB.getPreferredDay()}-${requestB.getPreferredShift()}`;

    const scarcityA = slotScarcityMap.get(keyA) || 0;
    const scarcityB = slotScarcityMap.get(keyB) || 0;

    if (scarcityA !== scarcityB) {
      return scarcityA - scarcityB; // ascending
    }

    // If the request are tied on scarcity, use the personDifficultyMap
    const difficultyA = personDifficultyMap.get(requestA.getPersonId()) || 0;
    const difficultyB = personDifficultyMap.get(requestB.getPersonId()) || 0;

    if (difficultyA !== difficultyB) {
      return difficultyA - difficultyB;
    }

    // Otherwise, introduce randomness to break the tie.
    // which gives a different assignment path on each roll.
    return Math.random() - 0.5;
  };
}
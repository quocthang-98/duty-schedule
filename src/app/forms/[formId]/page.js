'use client'

import { DndContext, DragOverlay, defaultDropAnimation } from "@dnd-kit/core";
import { snapCenterToCursor } from "@dnd-kit/modifiers";
import ResponsesFetcher from "@/components/fetchers/ResponsesFetcher";
import { useState, useCallback } from "react";
import { useParams } from "next/navigation"
import { getAllPersonRequests, getAllShiftRequests, getCleanResponsesArray } from "@/utils/dataProcessor";
import PersonCard from "@/components/workspace/PersonCard";
import ShiftTable from "@/components/workspace/ShiftTable";
import { Timetable } from "@/objects";
import { AssignedPersonChip } from "@/components/workspace/ShiftSlot";

const softDropAnimation = {
  ...defaultDropAnimation,
  duration: 150,
  easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
}

export default function Workspace() {

  const [timetable, setTimetable] = useState(() => new Timetable());
  const [shiftRequestList, setShiftRequestList] = useState([]);
  const [personList, setPersonList] = useState(null);
  const [activePerson, setActivePerson] = useState(null);
  const [activeDraggableType, setActiveDraggableType] = useState(null);

  const params = useParams();
  const formId = params.formId;

  const handleDataFetch = useCallback((data) => {
    const persons = getAllPersonRequests(data);
    const shiftRequests = getAllShiftRequests(data);

    setPersonList(persons);
    setShiftRequestList(shiftRequests);
  }, []);

  const handleDragStart = (e) => {
    const activeId = e.active.id;
    let personId = activeId;

    let type = 'card';

    if (typeof personId === 'string' && personId.endsWith('-chip')) {
      personId = personId.replace('-chip', '');
      type = 'chip';
    } else {
      type = 'card';
    }

    const person = personList.find(p => p.id === personId);
    setActivePerson(person);
    setActiveDraggableType(type);
  }

  const handleDragEnd = (e) => {
    const { active, over } = e;
    if (over) {
      let activePersonId = active.id;
      let targetId = over.id; // could either be a ShiftSlot ID or a PersonChip ID

      // If the source = a Chip
      if (typeof activePersonId === 'string' && activePersonId.endsWith('-chip')) {
        activePersonId = activePersonId.replace('-chip', '');
      }

      const draggedPerson = personList.find(p => p.id === activePersonId);
      if (!draggedPerson) return; // can't get the dragged object

      // If the target = a Chip
      if (typeof targetId === 'string' && targetId.endsWith('-chip')) {
        // Case A: Dragging a PersonChip over another PersonChip
        const targetPersonId = targetId.replace('-chip', '');
        const targetPerson = personList.find(p => p.id == targetPersonId);

        if (!targetPerson) return; // can't get the target object

        // Run the swapping logic
        setTimetable(prev => {
          const newTimetable = prev.swapPeople(draggedPerson, targetPerson);
          return newTimetable;
        });

      } else {

        // Case B: Dragging a PersonCard over a ShiftSlot
        setTimetable(prev => {
          const newTimetable = prev.movePersonToShift(targetId, draggedPerson);
          return newTimetable;
        });

      }
    }
    // Cleanup active drag state
    setActivePerson(null);
    setActiveDraggableType(null);
  };

  const isShiftValid = useCallback((shift) => {
    if (!activePerson) return false;

    const shiftKey = shift.getRequestKey();
    const requestedShiftKeys = activePerson.requests.map(req => `${req.day}-${req.shift}`);

    return requestedShiftKeys.includes(shiftKey);
  }, [activePerson]);

  const handleRemoveShift = (shiftId, personId) => {
    setTimetable(prev => {

      const newTimetable = prev.removePersonFromShift(shiftId, personId);
      return newTimetable;
    })
  }

  if (!personList) {
    return (
      <ResponsesFetcher formId={formId} onDataFetched={handleDataFetch} />
    )
  }

  // Freeze the list when dragging
  const sidebarClasses = `w-full max-w-[20vw] flex-shrink-0 h-full p-2 overflow-y-auto overflow-x-hidden ${activePerson ? 'pointer-events-none' : ''}`;

  return (
    <DndContext
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      autoScroll={false}>
      <div className="flex gap-4 p-12 h-screen max-h-screen">
        <div className={sidebarClasses}>
          {personList.map(person => (
            <PersonCard
              key={person.id}
              id={person.id}
              name={person.name}
              team={person.team}
              year={person.year}
              requests={person.requests} />
          ))}
        </div>
        <ShiftTable timetableInstance={timetable} onRemoveShift={handleRemoveShift} isShiftValid={isShiftValid} />
        {/* <pre>{JSON.stringify(personList, null, 2)}</pre> */}

        <DragOverlay dropAnimation={softDropAnimation} modifiers={[snapCenterToCursor]}>
          {activePerson ? (
            activeDraggableType === 'card' ? (
              <PersonCard
                id={activePerson.id}
                name={activePerson.name}
                team={activePerson.team}
                year={activePerson.year}
                requests={activePerson.requests}
                isOverlay
              />
            ) : (
              // Render a Chip component for dragging assigned people
              <AssignedPersonChip
                person={activePerson}
                onRemove={() => {}}
                isOverlay
              />
            )
          ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  )
}
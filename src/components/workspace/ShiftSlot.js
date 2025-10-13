import { useDraggable, useDroppable } from "@dnd-kit/core"

export default function ShiftSlot({ shift, onRemove, isShiftValid }) {
  const slotKey = shift.getShiftId();

  const maxPlacements = shift.getMaxPlacements();
  const assignedPeople = shift.getPlacements();

  const isEmpty = assignedPeople.length === 0;
  const isFull = assignedPeople.length >= maxPlacements;

  const { setNodeRef, isOver } = useDroppable({
    id: slotKey,
    disabled: isFull,
  });

  let bgClass = "bg-gray-50 outline-0 outline-green-500 transition duration-200";

  // If the active Person does request this Shift
  if (isShiftValid) {
    bgClass = "bg-green-100 outline-2 outline-green-500 transition duration-200";

    if (isOver) {
      // when a draggable is hovering
      bgClass = "bg-green-400 outline-2 outline-green-500 transition duration-200";
    }
  }

  const handleRemove = (personId) => {
    onRemove(shift.getShiftId(), personId);
  };

  return (
    <div
      ref={!isFull ? setNodeRef : null}
      className={`${bgClass}`}
    >
      {isEmpty ? (
        <div className="w-full flex flex-col h-32 justify-center items-center text-sm ">
          <p className="font-medium">Shift {shift.getShift()}</p>
          <p className="text-gray-500">
            {assignedPeople.length} / {maxPlacements}
          </p>
          <p className={`text-xs text-gray-500 font-semibold transition-opacity duration-75 ${isShiftValid ? '' : `opacity-0`}`}>
            Drag person here
          </p>
        </div>
      ) : (
        <div className={`relative w-full h-32 flex flex-col text-sm ${bgClass}`}>
          {assignedPeople.map((person) => (
            <AssignedPersonChip key={`${person.id}-chip`} person={person} onRemove={handleRemove} isSlotFull={isFull} />
          ))}
          {assignedPeople.length < maxPlacements ? (
            <p className="text-gray-500 absolute bottom-2 left-1/2 -translate-x-1/2">
              {assignedPeople.length} / {maxPlacements}
            </p>
          ) : ''}
        </div>
      )}
    </div>
  );
}

export function AssignedPersonChip({ person, onRemove, isSlotFull, isOverlay }) {

  const chipId = `${person.id}-chip`;

  const { attributes, listeners, setNodeRef: setDragRef, isDragging } = useDraggable({
    id: chipId,
  });

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: chipId,
    disabled: !isSlotFull, // only droppable when slot is full
  });

  const style = {
    opacity: isDragging ? 0.4 : 1,
    transition: isDragging ? "none" : "transform 200ms ease",
    zIndex: isOverlay ? 9999 : 'auto',
    scale: isOverlay ? 1.05 : 1,
    boxShadow: isOverlay ? "0 8px 16px rgba(0,0,0,0.15)" : undefined,
    transition: "background 200ms ease-in-out",
    height: isOverlay && "max-content",
  }

  const handleButtonClick = e => {
    e.stopPropagation();
    onRemove(person.id);
  }

  const setCombinedRef = (el) => {
    setDragRef(el);
    setDropRef(el);
  }

  return (
    <div
      ref={setCombinedRef}
      {...attributes}
      style={style}
      className={`h-1/2 flex items-center justify-between border border-gray-300 transition-colors duration-200 ease-in-out ${isOverlay ? "bg-blue-300 text-sm" : "bg-blue-200"
        }`}
    >
      <div {...listeners} className="overflow-hidden text-ellipsis h-full flex items-center" style={{ cursor: 'grab' }}>
        <span className="p-2 flex flex-col text-left">
          <p className="text-xs font-semibold">{person.team}</p>
          <p>{person.name}</p>
        </span>
      </div>
      {!isOverlay && (
        <button
          onClick={handleButtonClick}
          className="mr-2 text-xs text-red-600 hover:text-red-700"
        >
          ✕
        </button>
      )}
    </div>
  )
}
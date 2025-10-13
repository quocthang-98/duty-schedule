import { useDraggable } from "@dnd-kit/core"

export default function PersonCard({ id, name, team, year, requests, isOverlay }) {

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id,
  });

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    cursor: isDragging ? 'none' : 'grab',
    opacity: isDragging ? 0 : 1,
    boxShadow: isOverlay ? "0 8px 16px rgba(0,0,0,0.15)" : undefined,
  };

  return (
    <div ref={setNodeRef} {...listeners} {...attributes} style={style} className="px-4 py-2 border border-gray-300 bg-white w-full">
      <h3 className="font-semibold">{name}</h3>
      <p className="text-sm text-gray-600">{team} / {year}</p>
      {!isOverlay && <p className="text-sm text-gray-600">Đã chọn {requests.length} ca trực</p>}
    </div>
  )
}
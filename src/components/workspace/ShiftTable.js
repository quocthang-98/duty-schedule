import { convertDayIndexToString } from "@/utils/dataProcessor";
import ShiftSlot from "./ShiftSlot";

export default function ShiftTable({ timetableInstance, onRemoveShift, isShiftValid }) {

  const timetable = timetableInstance;
  const transposed = transpose(timetable.timetable);

  return (
    <table className="table-auto border-separate border-spacing-1 text-center h-min w-full">
      <thead>
        <tr>
          {timetable.timetable.map(day => (
            <th
              key={day[0].getDay()}
              className="border border-gray-300 p-4"
            >{convertDayIndexToString(day[0].getDay())}</th> /* Map the day labels */
          ))}
        </tr>
      </thead>
      <tbody>
        {transposed.map(row => (
          <tr key={`shift-${row[0].getShift()}`}>
            {row.map(shift => (
              <td
                key={`${shift.getDay()}-${shift.getShift()}`}
                className="border border-gray-300 w-1/6 h-32 p-0 align-top"
              >
                <ShiftSlot shift={shift} onRemove={onRemoveShift} isShiftValid={isShiftValid(shift)}  />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function transpose(matrix) {
  return matrix[0].map((_, colIndex) => {
    return matrix.map(row => row[colIndex])
  });
}

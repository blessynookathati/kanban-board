import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

type Priority = "Low" | "Medium" | "High";

type Props = {
  id: string;
  title: string;
  priority: Priority;
  assignee: string;
  dueDate?: string;
  onDelete: (id: string) => void;
};

export default function TaskCard({
  id,
  title,
  priority,
  assignee,
  dueDate,
  onDelete,
}: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const priorityColor: Record<Priority, string> = {
    Low: "border-green-500",
    Medium: "border-yellow-500",
    High: "border-red-500",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-gray-700 p-3 rounded-lg shadow border-l-4 ${priorityColor[priority]} cursor-grab active:cursor-grabbing`}
    >
      {/* Drag Area */}
      <div {...attributes} {...listeners}>
        <h3 className="font-semibold">{title}</h3>

        <p className="text-sm text-gray-300 mt-1">
          👤 {assignee}
        </p>

        {dueDate && (
          <p className="text-xs text-gray-400 mt-1">
            📅 {dueDate}
          </p>
        )}

        <p className="text-xs mt-1 font-medium">
          Priority: {priority}
        </p>
      </div>

      {/* Delete Button */}
      <button
        onClick={() => onDelete(id)}
        className="text-red-400 hover:text-red-500 text-sm mt-2"
      >
        ✕
      </button>
    </div>
  );
}
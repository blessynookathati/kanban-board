import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import TaskCard from "./TaskCard";
import { useState, useEffect } from "react";

type Status = "todo" | "inprogress" | "review" | "done";
type Priority = "Low" | "Medium" | "High";

type Task = {
  id: string;
  title: string;
  description: string;
  assignee: string;
  priority: Priority;
  dueDate?: string;
  status: Status;
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("kanban-tasks");
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: "1",
            title: "Design UI",
            description: "Create main layout",
            assignee: "Blessy",
            priority: "High",
            dueDate: "2026-03-10",
            status: "todo",
          },
        ];
  });

  useEffect(() => {
    localStorage.setItem("kanban-tasks", JSON.stringify(tasks));
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor)
  );

  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState("");
  const [description, setDescription] = useState("");
  const [assignee, setAssignee] = useState("");
  const [priority, setPriority] = useState<Priority>("Low");
  const [dueDate, setDueDate] = useState("");

  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [assigneeFilter, setAssigneeFilter] = useState("All");

  const columns: { key: Status; title: string }[] = [
    { key: "todo", title: "To Do" },
    { key: "inprogress", title: "In Progress" },
    { key: "review", title: "Review" },
    { key: "done", title: "Done" },
  ];

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      task.description.toLowerCase().includes(search.toLowerCase());

    const matchesPriority =
      priorityFilter === "All" || task.priority === priorityFilter;

    const matchesAssignee =
      assigneeFilter === "All" || task.assignee === assigneeFilter;

    return matchesSearch && matchesPriority && matchesAssignee;
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id === over.id) return;

    const activeIndex = tasks.findIndex((t) => t.id === active.id);
    const overIndex = tasks.findIndex((t) => t.id === over.id);

    if (activeIndex !== -1 && overIndex !== -1) {
      setTasks(arrayMove(tasks, activeIndex, overIndex));
    } else {
      const taskId = active.id as string;
      const newStatus = over.id as Status;

      setTasks(
        tasks.map((task) =>
          task.id === taskId ? { ...task, status: newStatus } : task
        )
      );
    }
  };

  const deleteTask = (id: string) => {
    if (confirm("Are you sure you want to delete this task?")) {
      setTasks(tasks.filter((task) => task.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-3xl font-bold mb-6 text-center">Kanban Board</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 justify-center mb-6">
        <input
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 bg-gray-800 rounded"
        />

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-4 py-2 bg-gray-800 rounded"
        >
          <option value="All">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

        <select
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
          className="px-4 py-2 bg-gray-800 rounded"
        >
          <option value="All">All Assignees</option>
          {[...new Set(tasks.map((t) => t.assignee))].map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>

        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 px-6 py-2 rounded hover:bg-blue-700"
        >
          Add Task
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-6 overflow-x-auto pb-4">
          {columns.map((column) => (
            <div
              key={column.key}
              id={column.key}
              className="bg-gray-800 rounded-xl p-4 shadow-lg min-h-[300px] min-w-[300px]"
            >
              <h2 className="text-xl font-semibold mb-4 flex justify-between">
                {column.title}
                <span className="bg-gray-700 text-sm px-2 py-1 rounded">
                  {
                    filteredTasks.filter(
                      (task) => task.status === column.key
                    ).length
                  }
                </span>
              </h2>

              <SortableContext
                items={filteredTasks
                  .filter((task) => task.status === column.key)
                  .map((task) => task.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3">
                  {filteredTasks
                    .filter((task) => task.status === column.key)
                    .map((task) => (
                      <TaskCard
                        key={task.id}
                        id={task.id}
                        title={task.title}
                        priority={task.priority}
                        assignee={task.assignee}
                        dueDate={task.dueDate}
                        onDelete={deleteTask}
                      />
                    ))}
                </div>
              </SortableContext>
            </div>
          ))}
        </div>
      </DndContext>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-gray-800 p-6 rounded-lg w-96 space-y-4">
            <h2 className="text-xl font-bold">Add Task</h2>

            <input
              placeholder="Title"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              className="w-full p-2 bg-gray-700 rounded"
            />

            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2 bg-gray-700 rounded"
            />

            <input
              placeholder="Assignee"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              className="w-full p-2 bg-gray-700 rounded"
            />

            <select
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as Priority)
              }
              className="w-full p-2 bg-gray-700 rounded"
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full p-2 bg-gray-700 rounded"
            />

            <div className="flex justify-between">
              <button
                onClick={() => setShowModal(false)}
                className="bg-gray-600 px-4 py-2 rounded"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  if (!newTask.trim()) return;

                  const task: Task = {
                    id: Date.now().toString(),
                    title: newTask,
                    description,
                    assignee,
                    priority,
                    dueDate,
                    status: "todo",
                  };

                  setTasks([...tasks, task]);
                  setShowModal(false);
                  setNewTask("");
                  setDescription("");
                  setAssignee("");
                  setPriority("Low");
                  setDueDate("");
                }}
                className="bg-blue-600 px-4 py-2 rounded"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
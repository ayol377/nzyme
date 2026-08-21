import React from "react";
import TasksQueueTasksTable from "./TasksQueueTasksTable";

function TasksQueueTasks() {

  return (
      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <div className="fi-card">
            <div className="fi-card-body">
              <h3>Tasks Queue</h3>

              <TasksQueueTasksTable />
            </div>
          </div>
        </div>
      </div>
  )

}

export default TasksQueueTasks
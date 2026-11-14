import {Link} from "react-router-dom";
import React from "react";
import MessageBusMessages from "./messages/MessageBusMessages";
import Routes from "../../../../util/ApiRoutes";
import TasksQueueTasks from "./tasks/TasksQueueTasks";
import usePageTitle from "../../../../util/UsePageTitle";

function MessagingPage() {

  usePageTitle("Cluster Messaging");

  return (
      <div>
        <div className="fi-row">
          <div className="fi-col-10">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item"><Link to={Routes.SYSTEM.CLUSTER.INDEX}>Cluster &amp; Nodes</Link></li>
                <li className="fi-breadcrumb-item active" aria-current="page">Messaging</li>
              </ol>
            </nav>
          </div>

          <div className="fi-col-2">
            <Link className="fi-btn fi-btn-light fi-float-end" to={Routes.SYSTEM.CLUSTER.INDEX}>Back</Link>
          </div>
        </div>

        <div className="fi-row">
          <div className="fi-col-12">
            <h1>Cluster Messaging</h1>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12">
            <div className="fi-card">
              <div className="fi-card-body">
                <p className="fi-mb-0">
                  This page provides real-time insights into inter-cluster communications. There is usually no need to
                  spend time here except when debugging something that went wrong, but you can feel free to dig around.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="fi-row">
          <div className="fi-col-12">
            <TasksQueueTasks />
          </div>
        </div>

        <div className="fi-row">
          <div className="fi-col-12">
            <MessageBusMessages />
          </div>
        </div>
      </div>
  )

}

export default MessagingPage;

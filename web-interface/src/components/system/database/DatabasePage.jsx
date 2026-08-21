import React, {useEffect, useState} from "react";
import SystemService from "../../../services/SystemService";
import CardTitleWithControls from "../../shared/CardTitleWithControls";
import GlobalDatabaseUsageTable from "./GlobalDatabaseUsageTable";
import {toast} from "react-toastify";
import usePageTitle from "../../../util/UsePageTitle";

const systemService = new SystemService();

function DatabasePage() {

  usePageTitle("Database");

  const [sizes, setSizes] = useState();
  const [revision, setRevision] = useState(new Date());

  useEffect(() => {
    setSizes(null);
    systemService.getDatabaseGlobalSizes(setSizes);
  }, [revision])

  const onPurge = () => {
    setRevision(new Date());
    toast.success('Data purge request submitted. It can take a while to complete.');
  }

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-12">
            <h1>Database</h1>
          </div>
        </div>

        <div className="fi-row">
          <div className="fi-col-12">
            <div className="fi-row fi-mt-3">
              <div className="fi-col-12 fi-col-6">
                <div className="fi-card">
                  <div className="fi-card-body">
                    <CardTitleWithControls title="Global Database Usage"
                                           slim={true}
                                           helpLink="https://go.nzyme.org/retention-time" />

                    <GlobalDatabaseUsageTable sizes={sizes} onPurge={onPurge} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}

export default DatabasePage;
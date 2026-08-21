import React from "react";
import usePageTitle from "../../util/UsePageTitle";
import LocationsTable from "./LocationsTable";
import CardTitleWithControls from "../shared/CardTitleWithControls";

export default function LocationsOverviewPage() {

  usePageTitle("Locations");

  return (
    <>
      <div className="fi-row">
        <div className="fi-col-12">
          <h1>Locations</h1>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <div className="fi-card">
            <div className="fi-card-body">
              <CardTitleWithControls title="All Locations"
                                     helpLink="https://go.nzyme.org/locations"
                                     slim={true} />

              <LocationsTable />
            </div>
          </div>
        </div>
      </div>
    </>
  )

}
import React from 'react'
import Versioncheck from './Versioncheck'
import usePageTitle from "../../util/UsePageTitle";

function VersionPage () {

  usePageTitle("Version");

  return (
        <div>
            <div className="fi-row">
                <div className="fi-col-12">
                    <h1>Version</h1>
                </div>
            </div>

            <div className="fi-row">
                <div className="fi-col-12">
                    <div className="fi-card">
                        <div className="fi-card-body">
                            <Versioncheck />
                        </div>
                    </div>
                </div>
            </div>

        </div>
  )
}

export default VersionPage

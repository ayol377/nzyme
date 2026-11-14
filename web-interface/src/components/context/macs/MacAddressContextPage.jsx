import {Link} from "react-router-dom";
import React, {useState} from "react";
import ApiRoutes from "../../../util/ApiRoutes";
import MacAddressContextTable from "./MacAddressContextTable";
import WithPermission from "../../misc/WithPermission";
import usePageTitle from "../../../util/UsePageTitle";

function MacAddressContextPage() {

  usePageTitle("Context: MAC Addresses");

  const [addressFilter, setAddressFilter] = useState("");
  const [addressFilterRevision, setAddressFilterRevision] = useState(0);

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-8">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item">Context</li>
                <li className="fi-breadcrumb-item active" aria-current="page">MAC Addresses</li>
              </ol>
            </nav>
          </div>
        </div>

        <div className="fi-row">
          <div className="fi-col-8">
            <h1>
              Context: MAC Addresses
            </h1>
          </div>

          <div className="fi-col-4 fi-text-end">
            <a href="https://go.nzyme.org/context" className="fi-btn fi-btn-ghost">Help</a>{' '}
            <WithPermission permission="mac_context_manage">
              <Link className="fi-btn fi-btn-light" to={ApiRoutes.CONTEXT.MAC_ADDRESSES.CREATE}>Create Context</Link>
            </WithPermission>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12 fi-col-8">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>All MAC Addresses with Context</h3>

                <div className="fi-row fi-mb-3">
                  <div className="fi-col-12 fi-col-8">
                    <div className="fi-inputgroup">
                      <input type="text" className="fi-input" id="macAddress"
                             autoComplete="off"
                             value={addressFilter} onChange={(e) => { setAddressFilter(e.target.value.toUpperCase()) }}
                             onKeyDown={(e) => {
                               if (e.key === "Enter") {
                                 e.preventDefault();
                                 setAddressFilterRevision(prevRev => prevRev + 1);
                               }
                             }} />
                      <div className="">
                        <button className="fi-btn fi-btn-ghost"
                                onClick={() => setAddressFilterRevision(prevRev => prevRev + 1)}>
                          Filter MAC Address
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <MacAddressContextTable addressFilter={addressFilter} addressFilterRevision={addressFilterRevision} />
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}

export default MacAddressContextPage;
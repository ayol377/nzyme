import React from "react";
import ApiRoutes from "../../../util/ApiRoutes";
import MacAddressContextTable from "./MacAddressContextTable";
import WithPermission from "../../misc/WithPermission";
import usePageTitle from "../../../util/UsePageTitle";

function MacAddressContextPage() {

  usePageTitle("Context: MAC Addresses");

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
              <a className="fi-btn fi-btn-light" href={ApiRoutes.CONTEXT.MAC_ADDRESSES.CREATE}>Create Context</a>
            </WithPermission>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12 fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>All MAC Addresses with Context</h3>

                <MacAddressContextTable />
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}

export default MacAddressContextPage;
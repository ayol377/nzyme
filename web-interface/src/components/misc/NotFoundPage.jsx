  import React from 'react'
  import usePageTitle from "../../util/UsePageTitle";

  export default function NotFoundPage() {

    usePageTitle("Page not found");

    return (
      <div>
        <div className="fi-row">
          <div className="fi-col-12">
            <h1>404 - Not found!</h1>
          </div>
        </div>

        <div className="fi-row fi-mt-2">
          <div className="fi-col-12">
            <div className="fi-note fi-note-danger fi-mb-0">
              <strong>Page not found.</strong>
            </div>
          </div>
        </div>
      </div>
    )

  }
import React from 'react'
import usePageTitle from "../../util/UsePageTitle";

function NotConnectedPage() {

  usePageTitle("Not Connected");

  return (
      <div className="fi-scene fi-auth">
        <div className="fi-auth-card">
          <div className="fi-auth-form">
                        <h1 className="fi-mb-3 fi-pb-3 fi-text-danger">Error.</h1>
                        <p className="fi-text-danger">
                          <strong>Web interface unable to connect to Nzyme REST API.</strong>
                        </p>

                        <div className="fi-mt-4">
                          <h6>Common issues include:</h6>
                          <ul>
                            <li>No Nzyme node is running.</li>
                            <li>A firewall blocks access from your browser to the leader node REST API.</li>
                            <li>The REST API is listening on an interface that is not reachable by your browser.</li>
                            <li>A node tells your browser a
                              wrong <code>http_external_uri</code> and your browser cannot connect to it.</li>
                          </ul>
                        </div>

                        <div className="fi-mt-4">
                          <a href="https://go.nzyme.org/not-connected" className="fi-btn fi-btn-sm fi-btn-ghost" target="_blank" rel="noreferrer">
                            Get Help in the Documentation
                          </a>
                        </div>
          </div>

          <div className="fi-auth-visual">
            <video autoPlay loop muted
                   poster={window.appConfig.assetsUri + "static/loginsplash_preview.jpg"}>
              <source src={window.appConfig.assetsUri + "static/loginsplash.mp4"} type="video/mp4" />
            </video>
          </div>
        </div>
      </div>
  )
}

export default NotConnectedPage
